package com.coachy.taekwondo

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.provider.Settings
import org.json.JSONObject
import java.io.File
import java.lang.ref.WeakReference
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.concurrent.thread

/**
 * Mises à jour proposées dans l'appli.
 * GitHub Actions publie à chaque version l'APK et un petit fichier version.json (numéro, nouveautés, empreinte SHA-256).
 * L'APK n'est installé que si son empreinte correspond ; Android refuse en plus tout APK signé avec une autre clé.
 */
object Updater {
    private const val BASE = "https://github.com/jonas971/coachy-taekwondo/releases/latest/download"
    private const val MAX_BYTES = 80L * 1024 * 1024

    @Volatile private var info: JSONObject? = null
    @Volatile private var ready: File? = null
    @Volatile private var waitingPermission = false
    private val busy = AtomicBoolean(false)
    @Volatile var activity: WeakReference<MainActivity>? = null

    fun state(step: String, percent: Int = 0, message: String = "") {
        val o = JSONObject().put("step", step).put("percent", percent).put("message", message)
        activity?.get()?.js("onUpdateState", o.toString())
    }

    private fun open(url: String): HttpURLConnection {
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 15000
        c.readTimeout = 30000
        c.instanceFollowRedirects = true
        c.useCaches = false
        if (c.responseCode != 200) {
            val code = c.responseCode
            c.disconnect()
            throw IllegalStateException("réponse $code")
        }
        if (c.url.protocol != "https") throw IllegalStateException("connexion non sécurisée")
        return c
    }

    private fun fetchInfo(): JSONObject {
        val c = open("$BASE/version.json")
        try {
            return JSONObject(c.inputStream.bufferedReader().use { it.readText() })
        } finally {
            c.disconnect()
        }
    }

    fun check(a: MainActivity) {
        activity = WeakReference(a)
        thread {
            val out = JSONObject()
            try {
                val i = fetchInfo()
                info = i
                out.put("ok", true)
                    .put("newer", i.getInt("code") > BuildConfig.VERSION_CODE)
                    .put("name", i.optString("name"))
                    .put("size", i.optLong("size"))
                    .put("notes", i.optJSONArray("notes"))
            } catch (e: Exception) {
                out.put("ok", false)
            }
            a.js("onUpdateInfo", out.toString())
        }
    }

    fun start(a: MainActivity) {
        activity = WeakReference(a)
        if (!busy.compareAndSet(false, true)) return
        thread {
            try {
                state("download", 0)
                val i = fetchInfo()
                info = i
                if (i.getInt("code") <= BuildConfig.VERSION_CODE) {
                    state("none")
                    return@thread
                }
                ready = download(a.applicationContext, i)
                install(a)
            } catch (e: Exception) {
                state("error", 0, "Le téléchargement n'a pas abouti. Vérifie ta connexion, puis réessaie.")
            } finally {
                busy.set(false)
            }
        }
    }

    private fun download(c: Context, i: JSONObject): File {
        val expected = i.getString("sha256").lowercase()
        val file = File(c.cacheDir, "maj.apk")
        val con = open("$BASE/CoachyTaekwondo.apk")
        val md = MessageDigest.getInstance("SHA-256")
        try {
            val total = if (con.contentLengthLong > 0) con.contentLengthLong else i.optLong("size")
            var done = 0L
            var last = -1
            con.inputStream.use { input ->
                file.outputStream().use { out ->
                    val buf = ByteArray(64 * 1024)
                    while (true) {
                        val n = input.read(buf)
                        if (n < 0) break
                        done += n
                        if (done > MAX_BYTES) throw IllegalStateException("fichier trop gros")
                        out.write(buf, 0, n)
                        md.update(buf, 0, n)
                        val p = if (total > 0) (done * 100 / total).toInt().coerceIn(0, 100) else 0
                        if (p != last) {
                            last = p
                            state("download", p)
                        }
                    }
                }
            }
        } finally {
            con.disconnect()
        }
        val sum = md.digest().joinToString("") { "%02x".format(it) }
        if (sum != expected) {
            file.delete()
            throw IllegalStateException("empreinte différente")
        }
        return file
    }

    private fun install(a: MainActivity) {
        val file = ready ?: return
        if (!a.packageManager.canRequestPackageInstalls()) {
            // Une seule fois : Android demande d'autoriser Coachy à installer ses propres mises à jour.
            waitingPermission = true
            state("permission")
            a.runOnUiThread {
                try {
                    a.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${a.packageName}")))
                } catch (e: Exception) {
                    waitingPermission = false
                    state("error", 0, "Autorise l'installation d'applis inconnues pour Coachy dans les réglages Android.")
                }
            }
            return
        }
        state("install", 100)
        val pi = a.packageManager.packageInstaller
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
        params.setAppPackageName(a.packageName)
        params.setSize(file.length())
        if (Build.VERSION.SDK_INT >= 31) {
            // À partir de la deuxième mise à jour, Android peut s'en passer si Coachy s'est déjà mise à jour elle-même.
            params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
        }
        val id = pi.createSession(params)
        try {
            pi.openSession(id).use { s ->
                s.openWrite("coachy.apk", 0, file.length()).use { out ->
                    file.inputStream().use { it.copyTo(out) }
                    s.fsync(out)
                }
                val flags = PendingIntent.FLAG_UPDATE_CURRENT or
                    (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
                val cb = PendingIntent.getBroadcast(a, id, Intent(a, InstallReceiver::class.java), flags)
                s.commit(cb.intentSender)
            }
        } catch (e: Exception) {
            pi.abandonSession(id)
            throw e
        }
    }

    /** Retour des réglages Android : on reprend l'installation si l'autorisation vient d'être donnée. */
    fun onResume(a: MainActivity) {
        activity = WeakReference(a)
        if (!waitingPermission) return
        waitingPermission = false
        if (!a.packageManager.canRequestPackageInstalls()) {
            state("error", 0, "Sans cette autorisation, Android ne peut pas installer la mise à jour.")
            return
        }
        if (!busy.compareAndSet(false, true)) return
        thread {
            try {
                install(a)
            } catch (e: Exception) {
                state("error", 0, "L'installation n'a pas abouti. Réessaie.")
            } finally {
                busy.set(false)
            }
        }
    }
}

class InstallReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, intent: Intent) {
        when (intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                @Suppress("DEPRECATION")
                val confirm = intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT) ?: return
                try {
                    val a = Updater.activity?.get()
                    if (a != null) a.startActivity(confirm)
                    else c.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                } catch (e: Exception) {
                    Updater.state("error", 0, "Android n'a pas pu ouvrir l'installation. Réessaie.")
                }
            }
            PackageInstaller.STATUS_SUCCESS -> Unit
            PackageInstaller.STATUS_FAILURE_ABORTED -> Updater.state("cancelled")
            PackageInstaller.STATUS_FAILURE_STORAGE -> Updater.state("error", 0, "Il n'y a pas assez de place sur le téléphone.")
            else -> Updater.state("error", 0, "L'installation n'a pas abouti. Réessaie.")
        }
    }
}

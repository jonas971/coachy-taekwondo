package com.coachy.taekwondo

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.Dialog
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.provider.Settings
import android.view.Gravity
import android.view.ViewGroup
import android.view.WindowManager
import android.provider.MediaStore
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import org.json.JSONArray
import org.json.JSONObject

/**
 * L'interface de Coachy Taekwondo est la page web validée dans la simulation (assets/index.html),
 * affichée en plein écran. Ce fichier ajoute ce qu'une page web ne sait pas faire seule :
 * notifications à l'heure prévue (même appli fermée), vibrations, bouton retour, panneau de démo.
 */
class MainActivity : ComponentActivity() {
    lateinit var web: WebView
    private var insetTop = 0
    private var insetBottom = 0

    /** Vidéo choisie ou filmée pour « Me filmer » : la page attend la réponse, même en cas d'annulation. */
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private val pickVideo = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val uri = if (r.resultCode == RESULT_OK) r.data?.data else null
        fileCallback?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
        fileCallback = null
    }

    /** Sauvegarde de la progression : Android demande où ranger le fichier, puis on y écrit le texte. Réponse dans window.onFileSaved. */
    private var pendingSave: String? = null
    private val pickSave = registerForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        val text = pendingSave
        pendingSave = null
        val ok = if (uri == null || text == null) "null" else try {
            contentResolver.openOutputStream(uri, "wt")!!.use { it.write(text.toByteArray()) }
            "true"
        } catch (e: Exception) {
            "false"
        }
        web.evaluateJavascript("window.onFileSaved && onFileSaved($ok)", null)
    }

    fun saveFile(name: String, text: String) {
        pendingSave = text
        try {
            pickSave.launch(name)
        } catch (e: Exception) {
            pendingSave = null
            web.evaluateJavascript("window.onFileSaved && onFileSaved(false)", null)
        }
    }

    private val askNotif = registerForActivityResult(ActivityResultContracts.RequestPermission()) { }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Notifier.ensureChannel(this)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        web = WebView(this)
        web.setBackgroundColor(Color.parseColor("#E9EDF2"))
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.mediaPlaybackRequiresUserGesture = false
        web.settings.allowFileAccess = true
        web.isVerticalScrollBarEnabled = false
        web.addJavascriptInterface(Bridge(this), "Android")
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val url = request.url.toString()
                if (url.startsWith("file:")) return false
                // liens externes : on les ouvre dans le panneau, sans quitter l'appli
                DemoDialog.show(this@MainActivity, url, "Vidéo")
                return true
            }

            // analyse vidéo : la page demande ces fichiers à une adresse réservée, on les lit dans l'appli (rien ne sort du téléphone)
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                val u = request.url
                if (u.host != "appassets.androidplatform.net") return null
                val name = u.lastPathSegment ?: return null
                val type = when {
                    name.endsWith(".js") -> "text/javascript"
                    name.endsWith(".wasm") -> "application/wasm"
                    else -> "application/octet-stream"
                }
                val headers = mapOf("Access-Control-Allow-Origin" to "*")
                return try {
                    WebResourceResponse(type, null, 200, "OK", headers, assets.open("pose/$name"))
                } catch (e: Exception) {
                    WebResourceResponse("text/plain", "utf-8", 404, "Not Found", headers, null)
                }
            }

            override fun onPageFinished(view: WebView, url: String) {
                pushInsets()
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                val pick = Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(if (params.acceptTypes.any { it.contains("json") }) "*/*" else "video/*")
                val film = Intent(MediaStore.ACTION_VIDEO_CAPTURE).putExtra(MediaStore.EXTRA_DURATION_LIMIT, 20)
                for (i in if (params.isCaptureEnabled) listOf(film, pick) else listOf(pick)) {
                    try {
                        pickVideo.launch(i)
                        return true
                    } catch (e: Exception) {
                        // pas d'appli photo : on propose de choisir une vidéo
                    }
                }
                fileCallback = null
                return false
            }
        }
        setContentView(web)

        ViewCompat.setOnApplyWindowInsetsListener(web) { _, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            insetTop = bars.top
            insetBottom = bars.bottom
            pushInsets()
            insets
        }

        web.loadUrl("file:///android_asset/index.html")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript("(window.onBack && window.onBack()) ? 1 : 0") { r ->
                    if (r != "1") {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                        isEnabled = true
                    }
                }
            }
        })

        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            askNotif.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    /** Transmet à la page la hauteur de la barre d'état et de la barre de navigation (en pixels CSS). */
    fun pushInsets() {
        if (!::web.isInitialized) return
        val d = resources.displayMetrics.density
        val top = (insetTop / d).toInt()
        val bottom = (insetBottom / d).toInt()
        web.evaluateJavascript(
            "document.documentElement.style.setProperty('--sat','${top}px');" +
                "document.documentElement.style.setProperty('--sab','${bottom}px');",
            null
        )
    }

    override fun onResume() {
        super.onResume()
        if (::web.isInitialized) web.evaluateJavascript("window.onAppResume && window.onAppResume()", null)
        Updater.onResume(this)
    }

    /** Appelle une fonction de la page avec un texte (JSON), depuis n'importe quel fil. */
    fun js(fn: String, arg: String) {
        runOnUiThread {
            if (::web.isInitialized && !isDestroyed) {
                web.evaluateJavascript("window.$fn && window.$fn(${JSONObject.quote(arg)})", null)
            }
        }
    }
}

/** Fonctions appelées depuis la page (window.Android.xxx). Elles tournent hors du fil principal. */
class Bridge(private val a: MainActivity) {

    @JavascriptInterface
    fun schedule(json: String) {
        Alarms.replaceAll(a.applicationContext, json)
    }

    @JavascriptInterface
    fun notify(title: String, text: String) {
        Notifier.show(a.applicationContext, title, text)
    }

    @JavascriptInterface
    fun vibrate(json: String) {
        try {
            val v = a.getSystemService(Vibrator::class.java) ?: return
            val t = json.trim()
            if (t.startsWith("[")) {
                val arr = JSONArray(t)
                val pattern = LongArray(arr.length() + 1)
                pattern[0] = 0
                for (i in 0 until arr.length()) pattern[i + 1] = arr.getLong(i)
                v.vibrate(VibrationEffect.createWaveform(pattern, -1))
            } else {
                v.vibrate(VibrationEffect.createOneShot(t.toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
            }
        } catch (e: Exception) {
            // vibration indisponible : on ignore
        }
    }

    /** Feuille de partage d'Android (messages, WhatsApp…). */
    @JavascriptInterface
    fun share(text: String) {
        a.runOnUiThread {
            val send = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_SUBJECT, "Coachy Taekwondo")
                putExtra(Intent.EXTRA_TEXT, text)
            }
            tryStart(a, Intent.createChooser(send, "Partager Coachy Taekwondo"))
        }
    }

    /** Range la progression dans un fichier choisi par la personne. */
    @JavascriptInterface
    fun saveFile(name: String, text: String) {
        a.runOnUiThread { a.saveFile(name, text) }
    }

    @JavascriptInterface
    fun versionCode(): Int = BuildConfig.VERSION_CODE

    @JavascriptInterface
    fun versionName(): String = BuildConfig.VERSION_NAME

    /** Demande à GitHub s'il existe une version plus récente ; réponse dans window.onUpdateInfo. */
    @JavascriptInterface
    fun checkUpdate() = Updater.check(a)

    /** Télécharge, vérifie et installe la dernière version ; avancement dans window.onUpdateState. */
    @JavascriptInterface
    fun startUpdate() = Updater.start(a)

    @JavascriptInterface
    fun openDemo(url: String, title: String) {
        a.runOnUiThread { DemoDialog.show(a, url, title) }
    }

    /** Change l'icône de l'appli selon le coach choisi (une entrée « activity-alias » par coach). */
    @JavascriptInterface
    fun setIcon(kind: String) {
        val aliases = mapOf(
            "redpanda" to "LauncherRedpanda", "tanuki" to "LauncherTanuki",
            "leopardcat" to "LauncherLeopardcat", "otter" to "LauncherOtter"
        )
        val target = aliases[kind] ?: return
        val prefs = a.getSharedPreferences("coachy_tkd", Context.MODE_PRIVATE)
        if (prefs.getString("icon", "redpanda") == kind) return
        val pm = a.packageManager
        try {
            // on active d'abord la nouvelle icône, puis on désactive les autres
            pm.setComponentEnabledSetting(
                ComponentName(a, "com.coachy.taekwondo.$target"),
                PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP
            )
            for ((k, name) in aliases) {
                if (k == kind) continue
                pm.setComponentEnabledSetting(
                    ComponentName(a, "com.coachy.taekwondo.$name"),
                    PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP
                )
            }
            prefs.edit().putString("icon", kind).apply()
        } catch (e: Exception) {
            // si le lanceur refuse, on garde l'icône actuelle
        }
    }

    @JavascriptInterface
    fun setLightStatus(light: Boolean) {
        a.runOnUiThread {
            WindowInsetsControllerCompat(a.window, a.window.decorView).isAppearanceLightStatusBars = light
        }
    }

    /** Écran allumé pendant la séance (appelé par keepAwake dans la page) ; rendu au système à la fin, à la sortie et après 10 min de pause. */
    @JavascriptInterface
    fun keepScreen(on: Boolean) {
        a.runOnUiThread {
            if (on) a.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            else a.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }

    @JavascriptInterface
    fun canExact(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true
        return a.getSystemService(AlarmManager::class.java).canScheduleExactAlarms()
    }

    @JavascriptInterface
    fun requestExact() {
        a.runOnUiThread {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                tryStart(a, Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:${a.packageName}")))
            }
        }
    }

    @JavascriptInterface
    fun openAppSettings() {
        a.runOnUiThread {
            tryStart(a, Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${a.packageName}")))
        }
    }

    @JavascriptInterface
    fun openAutostart() {
        a.runOnUiThread {
            val candidates = listOf(
                ComponentName("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"),
                ComponentName("com.miui.securitycenter", "com.miui.powercenter.PowerSettings"),
            )
            for (c in candidates) {
                if (tryStart(a, Intent().setComponent(c))) return@runOnUiThread
            }
            tryStart(a, Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${a.packageName}")))
        }
    }

    private fun tryStart(c: Context, i: Intent): Boolean = try {
        c.startActivity(i); true
    } catch (e: Exception) {
        false
    }
}

/** Panneau qui affiche une page externe par-dessus l'appli. */
object DemoDialog {
    @SuppressLint("SetJavaScriptEnabled")
    fun show(a: MainActivity, url: String, title: String) {
        val d = Dialog(a)
        val density = a.resources.displayMetrics.density
        val root = LinearLayout(a).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.WHITE)
        }
        val head = LinearLayout(a).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding((16 * density).toInt(), (10 * density).toInt(), (8 * density).toInt(), (6 * density).toInt())
        }
        val t = TextView(a).apply {
            text = title
            textSize = 18f
            setTextColor(Color.parseColor("#16181D"))
            setTypeface(typeface, android.graphics.Typeface.BOLD)
        }
        val close = Button(a).apply { text = "Fermer" }
        head.addView(t, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        head.addView(close)
        val src = TextView(a).apply {
            text = "Page externe"
            textSize = 12f
            setTextColor(Color.parseColor("#6B768C"))
            setPadding((16 * density).toInt(), 0, 0, (6 * density).toInt())
        }
        val wv = WebView(a).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            webViewClient = WebViewClient()   // les liens restent dans le panneau
            loadUrl(url)
        }
        root.addView(head)
        root.addView(src)
        root.addView(wv, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f))
        d.setContentView(root)
        close.setOnClickListener { d.dismiss() }
        d.setOnDismissListener { wv.destroy() }
        d.window?.let { w ->
            w.setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
            w.setGravity(Gravity.BOTTOM)
            w.setLayout(ViewGroup.LayoutParams.MATCH_PARENT, (a.resources.displayMetrics.heightPixels * 0.88).toInt())
        }
        d.show()
    }
}

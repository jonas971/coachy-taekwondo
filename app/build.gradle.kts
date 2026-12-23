plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Fournis par GitHub Actions : numéro de version et clé de signature (secrets du dépôt, jamais dans le code).
val build = (System.getenv("COACHY_BUILD") ?: "1").toInt()
val keyFile: String? = System.getenv("COACHY_KEYSTORE")
val keyPass: String? = System.getenv("COACHY_KEYSTORE_PASSWORD")

android {
    namespace = "com.coachy.taekwondo"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.coachy.taekwondo"
        minSdk = 26
        targetSdk = 35
        versionCode = build
        versionName = "1.$build"
    }

    signingConfigs {
        if (keyFile != null && keyPass != null) {
            create("coachy") {
                storeFile = file(keyFile)
                storePassword = keyPass
                keyAlias = "coachy"
                keyPassword = keyPass
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("coachy")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
}

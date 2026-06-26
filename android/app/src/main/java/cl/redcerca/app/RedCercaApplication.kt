package cl.redcerca.app

import android.app.Application
import cl.redcerca.app.data.TransportRepository

class RedCercaApplication : Application() {
    lateinit var repository: TransportRepository
        private set

    override fun onCreate() {
        super.onCreate()
        repository = TransportRepository(this)
    }
}

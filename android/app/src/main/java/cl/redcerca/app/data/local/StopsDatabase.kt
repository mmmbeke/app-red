package cl.redcerca.app.data.local

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import cl.redcerca.app.data.model.Stop
import java.io.File
import java.io.FileOutputStream
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

class StopsDatabase(context: Context) {

    private val appContext = context.applicationContext
    private val dbName = "redcerca.db"
    private val dbFile: File = appContext.getDatabasePath(dbName)

    private val database: SQLiteDatabase by lazy {
        ensureDatabase()
        SQLiteDatabase.openDatabase(dbFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY)
    }

    @Synchronized
    private fun ensureDatabase() {
        if (dbFile.exists()) return
        dbFile.parentFile?.mkdirs()
        appContext.assets.open(dbName).use { input ->
            FileOutputStream(dbFile).use { output ->
                input.copyTo(output)
            }
        }
    }

    fun searchStops(query: String, limit: Int = 40): List<Stop> {
        val trimmed = query.trim()
        if (trimmed.length < 2) return emptyList()

        val tokens = trimmed
            .split(Regex("[^\\p{L}\\p{N}]+"))
            .filter { it.isNotBlank() }

        if (tokens.isEmpty()) return emptyList()

        val ftsQuery = tokens.joinToString(" ") { "\"$it\"*" }

        return try {
            queryFts(ftsQuery, limit)
        } catch (e: Exception) {
            queryLike(trimmed, limit)
        }
    }

    private fun queryFts(ftsQuery: String, limit: Int): List<Stop> {
        val sql = """
            SELECT s.stop_id, s.name, s.lat, s.lon
            FROM stops_fts f
            JOIN stops s ON s.stop_id = f.stop_id
            WHERE stops_fts MATCH ?
            LIMIT ?
        """.trimIndent()

        return database.rawQuery(sql, arrayOf(ftsQuery, limit.toString())).use { cursor ->
            cursor.toStops()
        }
    }

    private fun queryLike(rawQuery: String, limit: Int): List<Stop> {
        val like = "%${rawQuery.lowercase()}%"
        val sql = """
            SELECT stop_id, name, lat, lon
            FROM stops
            WHERE name_norm LIKE ? OR id_norm LIKE ?
            LIMIT ?
        """.trimIndent()

        return database.rawQuery(sql, arrayOf(like, like, limit.toString())).use { cursor ->
            cursor.toStops()
        }
    }

    private fun android.database.Cursor.toStops(): List<Stop> = buildList {
        while (moveToNext()) {
            add(
                Stop(
                    id = getString(0),
                    name = getString(1),
                    lat = getDouble(2),
                    lon = getDouble(3)
                )
            )
        }
    }

    fun findNearby(lat: Double, lon: Double, radiusKm: Double = 0.8, limit: Int = 30): List<Stop> {
        val latDelta = radiusKm / 111.0
        val lonDelta = radiusKm / (111.0 * cos(Math.toRadians(lat)))

        val sql = """
            SELECT stop_id, name, lat, lon
            FROM stops
            WHERE lat BETWEEN ? AND ?
              AND lon BETWEEN ? AND ?
            LIMIT 500
        """.trimIndent()

        val minLat = lat - latDelta
        val maxLat = lat + latDelta
        val minLon = lon - lonDelta
        val maxLon = lon + lonDelta

        val candidates = database.rawQuery(
            sql,
            arrayOf(minLat.toString(), maxLat.toString(), minLon.toString(), maxLon.toString())
        ).use { cursor ->
            buildList {
                while (cursor.moveToNext()) {
                    val stopLat = cursor.getDouble(2)
                    val stopLon = cursor.getDouble(3)
                    val distance = haversineMeters(lat, lon, stopLat, stopLon)
                    if (distance <= radiusKm * 1000) {
                        add(
                            Stop(
                                id = cursor.getString(0),
                                name = cursor.getString(1),
                                lat = stopLat,
                                lon = stopLon,
                                distanceMeters = distance
                            )
                        )
                    }
                }
            }
        }

        return candidates
            .sortedBy { it.distanceMeters }
            .take(limit)
    }

    fun getStopById(stopId: String): Stop? {
        val sql = "SELECT stop_id, name, lat, lon FROM stops WHERE stop_id = ? LIMIT 1"
        return database.rawQuery(sql, arrayOf(stopId)).use { cursor ->
            if (cursor.moveToFirst()) {
                Stop(
                    id = cursor.getString(0),
                    name = cursor.getString(1),
                    lat = cursor.getDouble(2),
                    lon = cursor.getDouble(3)
                )
            } else {
                null
            }
        }
    }

    private fun haversineMeters(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val r = 6371000.0
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = sin(dLat / 2).pow(2) +
            cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(dLon / 2).pow(2)
        return r * 2 * atan2(sqrt(a), sqrt(1 - a))
    }
}

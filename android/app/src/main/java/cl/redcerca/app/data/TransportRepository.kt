package cl.redcerca.app.data

import android.content.Context
import cl.redcerca.app.data.local.StopsDatabase
import cl.redcerca.app.data.model.BusArrival
import cl.redcerca.app.data.model.BusRoute
import cl.redcerca.app.data.model.RouteStatus
import cl.redcerca.app.data.model.Stop
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlin.random.Random

class TransportRepository(context: Context) {

    private val stopsDb = StopsDatabase(context)
    private val routes: List<BusRoute> = loadRoutes(context)

    private fun loadRoutes(context: Context): List<BusRoute> {
        val json = context.assets.open("routes.json").bufferedReader().use { it.readText() }
        val parsed = Json { ignoreUnknownKeys = true }.decodeFromString<List<BusRouteDto>>(json)
        return parsed.map { dto ->
            BusRoute(
                id = dto.id,
                code = dto.code,
                name = dto.name,
                destination = dto.destination,
                color = dto.color,
                freq = estimateFrequency(dto.code),
                stops = estimateStops(dto.code),
                status = randomStatus(dto.code)
            )
        }
    }

    fun getAllRoutes(): List<BusRoute> = routes

    fun searchRoutes(query: String): List<BusRoute> {
        val q = query.trim().lowercase()
        if (q.isEmpty()) return routes
        return routes.filter {
            it.code.lowercase().contains(q) ||
                it.name.lowercase().contains(q) ||
                it.destination.lowercase().contains(q)
        }
    }

    fun getRouteById(routeId: String): BusRoute? = routes.find { it.id == routeId }

    suspend fun searchStops(query: String): List<Stop> = withContext(Dispatchers.IO) {
        stopsDb.searchStops(query)
    }

    suspend fun nearbyStops(lat: Double, lon: Double): List<Stop> = withContext(Dispatchers.IO) {
        stopsDb.findNearby(lat, lon)
    }

    suspend fun getStop(stopId: String): Stop? = withContext(Dispatchers.IO) {
        stopsDb.getStopById(stopId)
    }

    fun mockArrivals(route: BusRoute): List<BusArrival> {
        val seed = route.code.hashCode()
        val random = Random(seed)
        return listOf(
            BusArrival(
                id = "RED-${1000 + random.nextInt(9000)}",
                etaMinutes = 2 + random.nextInt(4),
                distance = "${300 + random.nextInt(700)} m",
                capacity = 0.2f + random.nextFloat() * 0.7f,
                plate = randomPlate(random)
            ),
            BusArrival(
                id = "RED-${1000 + random.nextInt(9000)}",
                etaMinutes = 6 + random.nextInt(6),
                distance = "${900 + random.nextInt(1500)} m",
                capacity = 0.3f + random.nextFloat() * 0.6f,
                plate = randomPlate(random)
            ),
            BusArrival(
                id = "RED-${1000 + random.nextInt(9000)}",
                etaMinutes = 12 + random.nextInt(8),
                distance = "${2 + random.nextInt(3)}.${random.nextInt(9)} km",
                capacity = 0.5f + random.nextFloat() * 0.45f,
                plate = randomPlate(random)
            )
        )
    }

    fun schematicStops(route: BusRoute): List<String> {
        val defaults = listOf(
            route.name.take(12),
            "Intermedia",
            route.destination.take(12)
        )
        val count = (route.stops / 5).coerceIn(6, 10)
        return List(count) { index ->
            when {
                index == 0 -> route.name.take(14)
                index == count - 1 -> route.destination.take(14)
                index == count / 2 -> "Central"
                else -> "Parada ${index + 1}"
            }
        }
    }

    private fun estimateFrequency(code: String): Int {
        val numeric = code.filter { it.isDigit() }.toIntOrNull() ?: 10
        return when {
            numeric < 200 -> 8
            numeric < 400 -> 10
            numeric < 600 -> 12
            else -> 15
        }
    }

    private fun estimateStops(code: String): Int {
        val numeric = code.filter { it.isDigit() }.toIntOrNull() ?: 30
        return (20 + (numeric % 40)).coerceIn(18, 65)
    }

    private fun randomStatus(code: String): RouteStatus {
        val mod = code.hashCode().mod(11)
        return when (mod) {
            0 -> RouteStatus.DEMORA
            1 -> RouteStatus.SIN_SERVICIO
            else -> RouteStatus.OPERATIVO
        }
    }

    private fun randomPlate(random: Random): String {
        val letters = "ABCDEFGHJKLMNPQRSTUVWXYZ"
        val l1 = letters[random.nextInt(letters.length)]
        val l2 = letters[random.nextInt(letters.length)]
        val l3 = letters[random.nextInt(letters.length)]
        val l4 = letters[random.nextInt(letters.length)]
        val n = random.nextInt(100)
        return "$l1$l2$l3$l4·${n.toString().padStart(2, '0')}"
    }

    @kotlinx.serialization.Serializable
    private data class BusRouteDto(
        val id: String,
        val code: String,
        val name: String,
        val destination: String,
        val color: String
    )
}

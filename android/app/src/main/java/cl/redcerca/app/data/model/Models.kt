package cl.redcerca.app.data.model

import kotlinx.serialization.Serializable

@Serializable
data class BusRoute(
    val id: String,
    val code: String,
    val name: String,
    val destination: String,
    val color: String,
    val freq: Int = 10,
    val stops: Int = 30,
    val status: RouteStatus = RouteStatus.OPERATIVO
)

enum class RouteStatus(val label: String) {
    OPERATIVO("operativo"),
    DEMORA("demora"),
    SIN_SERVICIO("sin servicio")
}

data class Stop(
    val id: String,
    val name: String,
    val lat: Double,
    val lon: Double,
    val distanceMeters: Double? = null
)

data class BusArrival(
    val id: String,
    val etaMinutes: Int,
    val distance: String,
    val capacity: Float,
    val plate: String
)

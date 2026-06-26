package cl.redcerca.app.ui.screen

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import cl.redcerca.app.data.TransportRepository
import cl.redcerca.app.data.model.BusRoute
import cl.redcerca.app.data.model.Stop
import cl.redcerca.app.ui.components.RouteCard
import cl.redcerca.app.ui.theme.BackgroundDark
import cl.redcerca.app.ui.theme.RedAccent
import cl.redcerca.app.ui.theme.SurfaceDark
import cl.redcerca.app.ui.theme.TextMuted
import cl.redcerca.app.ui.theme.TextPrimary

@Composable
fun StopDetailScreen(
    stopId: String,
    repository: TransportRepository,
    onBack: () -> Unit,
    onRouteClick: (BusRoute) -> Unit,
    modifier: Modifier = Modifier
) {
    var stop by remember { mutableStateOf<Stop?>(null) }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(stopId) {
        loading = true
        stop = repository.getStop(stopId)
        loading = false
    }

    val nearbyRoutes = remember(stopId) {
        repository.getAllRoutes()
            .filter { route ->
                route.name.lowercase().contains("providencia") ||
                    route.destination.lowercase().contains("maipu") ||
                    route.code.any { it.isDigit() }
            }
            .take(8)
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(SurfaceDark, BackgroundDark)))
            .statusBarsPadding()
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 20.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(
                onClick = onBack,
                modifier = Modifier
                    .size(40.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color.White.copy(alpha = 0.04f))
                    .border(1.dp, Color.White.copy(alpha = 0.08f), RoundedCornerShape(12.dp))
            ) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Volver", tint = TextPrimary)
            }
            Spacer(Modifier.size(12.dp))
            Text("Paradero", color = TextPrimary, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
        }

        when {
            loading -> {
                BoxCentered { CircularProgressIndicator(color = RedAccent) }
            }

            stop == null -> {
                BoxCentered { Text("Paradero no encontrado", color = TextMuted) }
            }

            else -> {
                val current = stop!!
                Column(modifier = Modifier.padding(horizontal = 20.dp)) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(RedAccent.copy(alpha = 0.08f))
                            .border(1.dp, RedAccent.copy(alpha = 0.25f), RoundedCornerShape(16.dp))
                            .padding(16.dp)
                    ) {
                        Text("CÓDIGO", color = TextMuted, fontSize = 10.sp)
                        Text(current.id, color = RedAccent, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                        Spacer(Modifier.height(8.dp))
                        Text("NOMBRE", color = TextMuted, fontSize = 10.sp)
                        Text(current.name, color = TextPrimary, fontSize = 16.sp)
                        Spacer(Modifier.height(8.dp))
                        Text(
                            text = "Lat ${"%.5f".format(current.lat)}, Lon ${"%.5f".format(current.lon)}",
                            color = TextMuted,
                            fontSize = 11.sp
                        )
                    }

                    Spacer(Modifier.height(16.dp))
                    Text(
                        "Recorridos sugeridos",
                        color = TextPrimary,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }

                LazyColumn(
                    contentPadding = PaddingValues(horizontal = 20.dp, vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(nearbyRoutes, key = { it.id }) { route ->
                        RouteCard(route = route, onClick = { onRouteClick(route) })
                    }
                }
            }
        }
    }
}

@Composable
private fun BoxCentered(content: @Composable () -> Unit) {
    androidx.compose.foundation.layout.Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.Center,
        content = { content() }
    )
}

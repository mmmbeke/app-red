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
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import cl.redcerca.app.data.model.BusRoute
import cl.redcerca.app.data.model.RouteStatus
import cl.redcerca.app.ui.components.BusCard
import cl.redcerca.app.ui.components.LiveBadge
import cl.redcerca.app.ui.components.SchematicMap
import cl.redcerca.app.ui.theme.BackgroundDark
import cl.redcerca.app.ui.theme.StatusDemora
import cl.redcerca.app.ui.theme.SurfaceDark
import cl.redcerca.app.ui.theme.TextMuted
import cl.redcerca.app.ui.theme.TextPrimary
import cl.redcerca.app.viewmodel.DetailViewModel

@Composable
fun DetailScreen(
    route: BusRoute,
    viewModel: DetailViewModel,
    onBack: () -> Unit,
    modifier: Modifier = Modifier
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    val routeColor = remember(route.color) { parseHexColor(route.color) }
    val stops = remember(route.id) { viewModel.schematicStops() }
    val buses = remember(route.id) { viewModel.arrivals() }
    val currentStop = stops.size / 2

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(SurfaceDark, BackgroundDark)))
            .statusBarsPadding()
    ) {
        Column(modifier = Modifier.padding(horizontal = 20.dp)) {
            Spacer(Modifier.height(12.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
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
                RouteBadge(code = route.code, color = routeColor)
                Spacer(Modifier.size(8.dp))
                Text(
                    text = "${route.name} → ${route.destination}",
                    color = TextPrimary,
                    fontSize = 14.sp,
                    maxLines = 1,
                    modifier = Modifier.weight(1f)
                )
            }

            Spacer(Modifier.height(16.dp))

            HeroCard(
                route = route,
                routeColor = routeColor,
                currentStopName = stops.getOrElse(currentStop) { route.name },
                currentStopIndex = currentStop,
                totalStops = stops.size,
                timeLabel = uiState.timeLabel
            )
        }

        LazyColumn(
            contentPadding = PaddingValues(horizontal = 20.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item {
                SchematicMap(
                    routeCode = route.code,
                    routeColor = routeColor,
                    stops = stops,
                    currentStopIndex = currentStop,
                    buses = buses
                )
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Próximos buses", color = TextPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                    LiveBadge()
                }
            }

            items(buses, key = { it.id }) { bus ->
                BusCard(bus = bus, routeColor = routeColor)
            }

            if (route.status == RouteStatus.DEMORA) {
                item { DelayAlert() }
            }

            item { Spacer(Modifier.height(24.dp)) }
        }
    }
}

@Composable
private fun RouteBadge(code: String, color: Color) {
    Text(
        text = code,
        modifier = Modifier
            .clip(RoundedCornerShape(8.dp))
            .background(color.copy(alpha = 0.14f))
            .border(1.5.dp, color, RoundedCornerShape(8.dp))
            .padding(horizontal = 10.dp, vertical = 6.dp),
        color = color,
        fontSize = 14.sp,
        fontWeight = FontWeight.Bold
    )
}

@Composable
private fun HeroCard(
    route: BusRoute,
    routeColor: Color,
    currentStopName: String,
    currentStopIndex: Int,
    totalStops: Int,
    timeLabel: String
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(
                Brush.linearGradient(
                    listOf(routeColor.copy(alpha = 0.1f), routeColor.copy(alpha = 0.03f))
                )
            )
            .border(1.dp, routeColor.copy(alpha = 0.28f), RoundedCornerShape(16.dp))
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column {
                Text("PARADERO ACTUAL", color = TextMuted, fontSize = 10.sp, letterSpacing = 1.sp)
                Text(
                    text = currentStopName,
                    color = TextPrimary,
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Parada ${currentStopIndex + 1}/$totalStops",
                    color = TextMuted,
                    fontSize = 11.sp,
                    modifier = Modifier.padding(top = 4.dp)
                )
            }
            Column(horizontalAlignment = Alignment.End) {
                Text("HORA LOCAL", color = TextMuted, fontSize = 10.sp, letterSpacing = 1.sp)
                Text(
                    text = timeLabel,
                    color = routeColor,
                    fontSize = 28.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }

        Spacer(Modifier.height(12.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(1.dp)
                .background(Color.White.copy(alpha = 0.07f))
        )
        Spacer(Modifier.height(12.dp))

        Row(modifier = Modifier.fillMaxWidth()) {
            StatCell("Frecuencia", "${route.freq} min", TextPrimary, Modifier.weight(1f))
            StatCell("Total paradas", "${route.stops}", TextPrimary, Modifier.weight(1f))
            StatCell("Estado", route.status.label.replaceFirstChar { it.titlecase() }, statusColor(route.status), Modifier.weight(1f))
        }
    }
}

@Composable
private fun StatCell(label: String, value: String, valueColor: Color, modifier: Modifier = Modifier) {
    Column(modifier = modifier) {
        Text(label.uppercase(), color = TextMuted, fontSize = 9.sp)
        Text(value, color = valueColor, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun DelayAlert() {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(StatusDemora.copy(alpha = 0.06f))
            .border(1.dp, StatusDemora.copy(alpha = 0.2f), RoundedCornerShape(12.dp))
            .padding(14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Box(
            modifier = Modifier
                .size(32.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(StatusDemora.copy(alpha = 0.12f)),
            contentAlignment = Alignment.Center
        ) {
            Text("!", color = StatusDemora, fontWeight = FontWeight.Black)
        }
        Column {
            Text("Demora en recorrido", color = StatusDemora, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            Text("Incidencia reportada. +5 min est.", color = TextMuted, fontSize = 10.sp)
        }
    }
}

private fun parseHexColor(hex: String): Color {
    val clean = hex.removePrefix("#")
    return Color(0xFF000000L or clean.toLong(16))
}

private fun statusColor(status: RouteStatus): Color = when (status) {
    RouteStatus.OPERATIVO -> Color(0xFF39FF14)
    RouteStatus.DEMORA -> StatusDemora
    RouteStatus.SIN_SERVICIO -> Color(0xFFFF4444)
}

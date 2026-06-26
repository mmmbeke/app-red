package cl.redcerca.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import cl.redcerca.app.data.model.BusRoute
import cl.redcerca.app.data.model.RouteStatus
import cl.redcerca.app.ui.theme.StatusDemora
import cl.redcerca.app.ui.theme.StatusOperativo
import cl.redcerca.app.ui.theme.StatusSinServicio
import cl.redcerca.app.ui.theme.TextMuted
import cl.redcerca.app.ui.theme.TextPrimary
import cl.redcerca.app.ui.theme.TextSecondary

private fun statusColor(status: RouteStatus): Color = when (status) {
    RouteStatus.OPERATIVO -> StatusOperativo
    RouteStatus.DEMORA -> StatusDemora
    RouteStatus.SIN_SERVICIO -> StatusSinServicio
}

private fun parseColor(hex: String): Color {
    val clean = hex.removePrefix("#")
    return Color(0xFF000000L or clean.toLong(16))
}

@Composable
fun RouteCard(
    route: BusRoute,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val routeColor = parseColor(route.color)
    val statusTint = statusColor(route.status)

    GlassCard(
        modifier = modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        accentColor = routeColor
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(52.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(routeColor.copy(alpha = 0.12f))
                    .border(2.dp, routeColor, RoundedCornerShape(12.dp)),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = route.code,
                    color = routeColor,
                    fontSize = 14.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }

            Spacer(Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = route.name,
                            color = TextPrimary,
                            fontSize = 14.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "↗ ${route.destination}",
                            color = TextMuted,
                            fontSize = 12.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }

                    StatusPill(status = route.status, color = statusTint)
                }

                Spacer(Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Text(
                        text = "c/${route.freq} min",
                        color = TextSecondary,
                        fontSize = 12.sp
                    )
                    Text(
                        text = "${route.stops} parad.",
                        color = TextSecondary,
                        fontSize = 12.sp
                    )
                }
            }
        }
    }
}

@Composable
private fun StatusPill(status: RouteStatus, color: Color) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(50))
            .background(color.copy(alpha = 0.1f))
            .border(1.dp, color.copy(alpha = 0.25f), RoundedCornerShape(50))
            .padding(horizontal = 8.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Box(
            modifier = Modifier
                .size(6.dp)
                .clip(RoundedCornerShape(50))
                .background(color)
        )
        Text(
            text = status.label,
            color = color,
            fontSize = 10.sp
        )
    }
}

@Composable
fun StopResultCard(
    stopName: String,
    stopId: String,
    distanceLabel: String?,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    GlassCard(
        modifier = modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        accentColor = Color(0xFF00E5FF)
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = stopName,
                    color = TextPrimary,
                    fontSize = 14.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = stopId,
                    color = TextMuted,
                    fontSize = 11.sp
                )
            }
            if (distanceLabel != null) {
                Text(
                    text = distanceLabel,
                    color = Color(0xFF00E5FF),
                    fontSize = 12.sp
                )
            }
        }
    }
}

package cl.redcerca.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import cl.redcerca.app.data.model.BusArrival
import cl.redcerca.app.ui.theme.StatusDemora
import cl.redcerca.app.ui.theme.StatusOperativo
import cl.redcerca.app.ui.theme.StatusSinServicio
import cl.redcerca.app.ui.theme.TextMuted
import cl.redcerca.app.ui.theme.TextPrimary
import cl.redcerca.app.ui.theme.TextSecondary

@Composable
fun BusCard(
    bus: BusArrival,
    routeColor: Color,
    modifier: Modifier = Modifier
) {
    val cap = bus.capacity.coerceIn(0f, 1f)
    val capColor = when {
        cap < 0.5f -> StatusOperativo
        cap < 0.8f -> StatusDemora
        else -> StatusSinServicio
    }
    val capLabel = when {
        cap < 0.5f -> "Libre"
        cap < 0.8f -> "Lleno"
        else -> "Saturado"
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(Color.White.copy(alpha = 0.03f))
            .border(1.dp, Color.White.copy(alpha = 0.07f), RoundedCornerShape(12.dp))
            .padding(14.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(36.dp, 28.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(routeColor.copy(alpha = 0.12f))
                        .border(1.dp, routeColor.copy(alpha = 0.28f), RoundedCornerShape(8.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Box(
                        modifier = Modifier
                            .width(20.dp)
                            .height(2.dp)
                            .background(routeColor.copy(alpha = 0.5f))
                    )
                }
                Spacer(Modifier.width(10.dp))
                Column {
                    Text(text = bus.id, color = TextPrimary, fontSize = 14.sp)
                    Text(text = bus.plate, color = TextMuted, fontSize = 10.sp)
                }
            }

            Column(horizontalAlignment = Alignment.End) {
                Row(verticalAlignment = Alignment.Bottom) {
                    Text(
                        text = "${bus.etaMinutes}",
                        color = routeColor,
                        fontSize = 24.sp
                    )
                    Text(
                        text = " min",
                        color = routeColor.copy(alpha = 0.7f),
                        fontSize = 12.sp
                    )
                }
                Text(text = bus.distance, color = TextMuted, fontSize = 10.sp)
            }
        }

        Spacer(Modifier.height(12.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(text = "Ocupación", color = TextSecondary, fontSize = 10.sp)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "${(cap * 100).toInt()}%",
                    color = TextMuted,
                    fontSize = 10.sp
                )
                Text(text = capLabel, color = capColor, fontSize = 10.sp)
            }
        }

        Spacer(Modifier.height(6.dp))

        LinearProgressIndicator(
            progress = { cap },
            modifier = Modifier
                .fillMaxWidth()
                .height(6.dp)
                .clip(RoundedCornerShape(50)),
            color = capColor,
            trackColor = Color.White.copy(alpha = 0.07f)
        )
    }
}

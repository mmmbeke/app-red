package cl.redcerca.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import cl.redcerca.app.data.model.BusArrival
import cl.redcerca.app.ui.theme.StatusOperativo
import cl.redcerca.app.ui.theme.TextMuted
import cl.redcerca.app.ui.theme.TextPrimary

@Composable
fun SchematicMap(
    routeCode: String,
    routeColor: Color,
    stops: List<String>,
    currentStopIndex: Int,
    buses: List<BusArrival>,
    modifier: Modifier = Modifier
) {
    GlassCard(modifier = modifier.fillMaxWidth(), accentColor = routeColor) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "RECORRIDO $routeCode",
                    color = TextMuted,
                    fontSize = 11.sp,
                    letterSpacing = 1.sp
                )
                LiveBadge()
            }

            val textMeasurer = rememberTextMeasurer()
            val total = stops.size.coerceAtLeast(2)

            Canvas(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(96.dp)
            ) {
                val startX = 20f
                val endX = size.width - 20f
                val y = size.height / 2f
                val span = endX - startX

                drawLine(
                    color = Color.White.copy(alpha = 0.06f),
                    start = Offset(startX, y),
                    end = Offset(endX, y),
                    strokeWidth = 6f
                )

                val progressX = startX + span * (currentStopIndex.toFloat() / (total - 1))
                drawLine(
                    color = routeColor,
                    start = Offset(startX, y),
                    end = Offset(progressX, y),
                    strokeWidth = 5f
                )

                stops.forEachIndexed { index, stop ->
                    val x = startX + span * (index.toFloat() / (total - 1))
                    val passed = index <= currentStopIndex
                    val current = index == currentStopIndex
                    val radius = if (current) 8f else 5f

                    if (current) {
                        drawCircle(
                            color = routeColor.copy(alpha = 0.25f),
                            radius = 18f,
                            center = Offset(x, y),
                            style = Stroke(width = 1f)
                        )
                    }

                    drawCircle(
                        color = when {
                            current -> routeColor
                            passed -> routeColor.copy(alpha = 0.45f)
                            else -> Color.White.copy(alpha = 0.12f)
                        },
                        radius = radius,
                        center = Offset(x, y)
                    )

                    if (index % 2 == 0) {
                        val label = if (stop.length > 8) stop.take(7) + "." else stop
                        drawText(
                            textMeasurer = textMeasurer,
                            text = label,
                            topLeft = Offset(x - 24f, y + 18f),
                            style = TextStyle(
                                color = if (current) TextPrimary else TextMuted,
                                fontSize = 10.sp
                            )
                        )
                    }
                }

                buses.take(3).forEachIndexed { index, bus ->
                    val pos = 2.5f + index * 2.3f
                    val x = startX + span * (pos / (total - 1))
                    val busColor = when (index) {
                        0 -> routeColor
                        1 -> Color(0xFFFFB800)
                        else -> Color(0xFFFF6B35)
                    }

                    val path = Path().apply {
                        moveTo(x, y - 16f)
                        lineTo(x - 8f, y - 4f)
                        lineTo(x + 8f, y - 4f)
                        close()
                    }
                    drawPath(path, busColor.copy(alpha = 0.9f))

                    drawText(
                        textMeasurer = textMeasurer,
                        text = "${bus.etaMinutes}m",
                        topLeft = Offset(x - 12f, y - 30f),
                        style = TextStyle(
                            color = busColor,
                            fontSize = 9.sp
                        )
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(text = stops.firstOrNull().orEmpty(), color = TextMuted, fontSize = 10.sp)
                Text(text = stops.lastOrNull().orEmpty(), color = TextMuted, fontSize = 10.sp)
            }
        }
    }
}

@Composable
fun LiveBadge(modifier: Modifier = Modifier) {
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Canvas(modifier = Modifier.size(6.dp)) {
            drawCircle(color = StatusOperativo, radius = size.minDimension / 2)
        }
        Text(text = "EN VIVO", color = StatusOperativo, fontSize = 11.sp)
    }
}

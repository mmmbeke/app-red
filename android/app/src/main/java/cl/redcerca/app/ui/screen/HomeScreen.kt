package cl.redcerca.app.ui.screen

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.NotificationsNone
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import cl.redcerca.app.data.model.BusRoute
import cl.redcerca.app.data.model.Stop
import cl.redcerca.app.ui.components.RouteCard
import cl.redcerca.app.ui.components.StopResultCard
import cl.redcerca.app.ui.theme.BackgroundDark
import cl.redcerca.app.ui.theme.RedAccent
import cl.redcerca.app.ui.theme.RedPrimary
import cl.redcerca.app.ui.theme.SurfaceDark
import cl.redcerca.app.ui.theme.TextMuted
import cl.redcerca.app.ui.theme.TextPrimary
import cl.redcerca.app.ui.theme.TextSecondary
import cl.redcerca.app.viewmodel.HomeTab
import cl.redcerca.app.viewmodel.HomeViewModel

@Composable
fun HomeScreen(
    viewModel: HomeViewModel,
    onRouteClick: (BusRoute) -> Unit,
    onStopClick: (Stop) -> Unit,
    modifier: Modifier = Modifier
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(SurfaceDark, BackgroundDark)
                )
            )
            .statusBarsPadding()
    ) {
        Column(modifier = Modifier.padding(horizontal = 20.dp)) {
            Spacer(Modifier.height(12.dp))
            HeaderRow()
            Spacer(Modifier.height(24.dp))
            SearchBar(
                query = uiState.query,
                onQueryChange = viewModel::onQueryChange,
                onClear = { viewModel.onQueryChange("") }
            )
            Spacer(Modifier.height(12.dp))
            FilterRow(
                selected = uiState.tab,
                onSelect = viewModel::onTabChange
            )
            Spacer(Modifier.height(12.dp))
            ResultSummary(
                routeCount = uiState.filteredRoutes.size,
                stopCount = uiState.stopResults.size,
                tab = uiState.tab
            )
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (uiState.tab == HomeTab.PARADEROS) {
                if (uiState.query.trim().length < 2) {
                    item { EmptyState("Escribe el nombre o código de un paradero para buscar") }
                } else {
                    items(uiState.stopResults, key = { it.id }) { stop ->
                        StopResultCard(
                            stopName = stop.name,
                            stopId = stop.id,
                            distanceLabel = stop.distanceMeters?.let { "${it.toInt()} m" },
                            onClick = { onStopClick(stop) }
                        )
                    }
                    if (uiState.stopResults.isEmpty() && !uiState.isSearchingStops) {
                        item { EmptyState("Sin paraderos para \"${uiState.query}\"") }
                    }
                }
            } else {
                items(uiState.filteredRoutes, key = { it.id }) { route ->
                    RouteCard(route = route, onClick = { onRouteClick(route) })
                }
                if (uiState.filteredRoutes.isEmpty()) {
                    item { EmptyState("Sin recorridos para \"${uiState.query}\"") }
                }
            }

            item { Spacer(Modifier.height(24.dp)) }
        }
    }
}

@Composable
private fun HeaderRow() {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column {
            Row(verticalAlignment = Alignment.CenterVertically) {
                RedLogo()
                Spacer(Modifier.size(10.dp))
                Text(
                    text = "RED",
                    color = TextPrimary,
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Cerca",
                    color = RedAccent,
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold
                )
            }
            Text(
                text = "Santiago · Tiempo real",
                color = TextMuted,
                fontSize = 12.sp,
                modifier = Modifier.padding(start = 38.dp)
            )
        }

        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(Color.White.copy(alpha = 0.04f))
                .border(1.dp, Color.White.copy(alpha = 0.08f), RoundedCornerShape(12.dp)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Default.NotificationsNone,
                contentDescription = null,
                tint = TextSecondary
            )
        }
    }
}

@Composable
private fun RedLogo() {
    Box(modifier = Modifier.size(28.dp), contentAlignment = Alignment.Center) {
        Box(
            modifier = Modifier
                .size(20.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(Brush.linearGradient(listOf(RedAccent, RedPrimary)))
        )
        Box(
            modifier = Modifier
                .size(10.dp)
                .clip(RoundedCornerShape(2.dp))
                .background(SurfaceDark)
        )
        Box(
            modifier = Modifier
                .size(6.dp)
                .clip(RoundedCornerShape(50))
                .background(RedAccent)
        )
    }
}

@Composable
private fun SearchBar(
    query: String,
    onQueryChange: (String) -> Unit,
    onClear: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(Color.White.copy(alpha = 0.07f))
            .border(1.dp, RedAccent.copy(alpha = 0.3f), RoundedCornerShape(16.dp))
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(Icons.Default.Search, contentDescription = null, tint = TextMuted)
            Spacer(Modifier.size(12.dp))
            BasicTextField(
                value = query,
                onValueChange = onQueryChange,
                modifier = Modifier.weight(1f),
                textStyle = androidx.compose.ui.text.TextStyle(
                    color = TextPrimary,
                    fontSize = 14.sp
                ),
                cursorBrush = SolidColor(RedAccent),
                decorationBox = { inner ->
                    if (query.isEmpty()) {
                        Text("Línea, paradero o destino...", color = TextMuted, fontSize = 14.sp)
                    }
                    inner()
                }
            )
            AnimatedVisibility(visible = query.isNotEmpty()) {
                IconButton(onClick = onClear, modifier = Modifier.size(24.dp)) {
                    Icon(Icons.Default.Close, contentDescription = "Limpiar", tint = TextMuted)
                }
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(1.dp)
                .background(
                    Brush.horizontalGradient(
                        listOf(Color.Transparent, RedAccent.copy(alpha = 0.6f), Color.Transparent)
                    )
                )
        )
    }
}

@Composable
private fun FilterRow(selected: HomeTab, onSelect: (HomeTab) -> Unit) {
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        HomeTab.entries.forEach { tab ->
            val active = tab == selected
            Text(
                text = tab.label,
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .background(if (active) RedAccent.copy(alpha = 0.12f) else Color.White.copy(alpha = 0.04f))
                    .border(
                        1.dp,
                        if (active) RedAccent.copy(alpha = 0.45f) else Color.White.copy(alpha = 0.08f),
                        RoundedCornerShape(8.dp)
                    )
                    .clickable { onSelect(tab) }
                    .padding(horizontal = 14.dp, vertical = 8.dp),
                color = if (active) RedAccent else TextSecondary,
                fontSize = 12.sp
            )
        }
    }
}

@Composable
private fun ResultSummary(routeCount: Int, stopCount: Int, tab: HomeTab) {
    val text = when (tab) {
        HomeTab.PARADEROS -> "$stopCount paradero${if (stopCount != 1) "s" else ""}"
        else -> "$routeCount recorrido${if (routeCount != 1) "s" else ""}"
    }
    Text(text = text, color = TextMuted, fontSize = 12.sp)
}

@Composable
private fun EmptyState(message: String) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 48.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(text = message, color = TextSecondary, fontSize = 14.sp)
    }
}

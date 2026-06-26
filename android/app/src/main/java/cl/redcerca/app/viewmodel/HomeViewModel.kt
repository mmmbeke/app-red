package cl.redcerca.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import cl.redcerca.app.data.TransportRepository
import cl.redcerca.app.data.model.BusRoute
import cl.redcerca.app.data.model.RouteStatus
import cl.redcerca.app.data.model.Stop
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class HomeTab(val label: String) {
    TODOS("Todos"),
    OPERATIVO("Operativo"),
    PARADEROS("Paraderos")
}

data class HomeUiState(
    val query: String = "",
    val tab: HomeTab = HomeTab.TODOS,
    val filteredRoutes: List<BusRoute> = emptyList(),
    val stopResults: List<Stop> = emptyList(),
    val isSearchingStops: Boolean = false
)

class HomeViewModel(
    private val repository: TransportRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(HomeUiState())
    val uiState: StateFlow<HomeUiState> = _uiState.asStateFlow()

    private var stopSearchJob: Job? = null

    init {
        refreshRoutes()
    }

    fun onQueryChange(query: String) {
        _uiState.update { it.copy(query = query) }
        when (_uiState.value.tab) {
            HomeTab.PARADEROS -> searchStopsDebounced(query)
            else -> refreshRoutes(query)
        }
    }

    fun onTabChange(tab: HomeTab) {
        _uiState.update { it.copy(tab = tab) }
        val query = _uiState.value.query
        when (tab) {
            HomeTab.PARADEROS -> searchStopsDebounced(query)
            else -> refreshRoutes(query)
        }
    }

    private fun refreshRoutes(query: String = _uiState.value.query) {
        val base = repository.searchRoutes(query)
        val filtered = when (_uiState.value.tab) {
            HomeTab.OPERATIVO -> base.filter { it.status == RouteStatus.OPERATIVO }
            HomeTab.PARADEROS -> base
            HomeTab.TODOS -> base
        }
        _uiState.update { it.copy(filteredRoutes = filtered) }
    }

    private fun searchStopsDebounced(query: String) {
        stopSearchJob?.cancel()
        if (query.trim().length < 2) {
            _uiState.update { it.copy(stopResults = emptyList(), isSearchingStops = false) }
            return
        }
        stopSearchJob = viewModelScope.launch {
            _uiState.update { it.copy(isSearchingStops = true) }
            delay(250)
            val results = repository.searchStops(query)
            _uiState.update { it.copy(stopResults = results, isSearchingStops = false) }
        }
    }
}

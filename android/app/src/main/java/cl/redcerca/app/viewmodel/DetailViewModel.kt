package cl.redcerca.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import cl.redcerca.app.data.TransportRepository
import cl.redcerca.app.data.model.BusArrival
import cl.redcerca.app.data.model.BusRoute
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.time.LocalTime
import java.time.format.DateTimeFormatter

data class DetailUiState(
    val timeLabel: String = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm"))
)

class DetailViewModel(
    private val repository: TransportRepository,
    private val route: BusRoute
) : ViewModel() {

    private val _uiState = MutableStateFlow(DetailUiState())
    val uiState: StateFlow<DetailUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            while (isActive) {
                delay(1000)
                _uiState.update {
                    it.copy(
                        timeLabel = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm"))
                    )
                }
            }
        }
    }

    fun arrivals(): List<BusArrival> = repository.mockArrivals(route)

    fun schematicStops(): List<String> = repository.schematicStops(route)
}

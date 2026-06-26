package cl.redcerca.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import cl.redcerca.app.data.TransportRepository
import cl.redcerca.app.data.model.BusRoute
import cl.redcerca.app.data.model.Stop
import cl.redcerca.app.ui.screen.DetailScreen
import cl.redcerca.app.ui.screen.HomeScreen
import cl.redcerca.app.ui.screen.StopDetailScreen
import cl.redcerca.app.ui.theme.BackgroundDark
import cl.redcerca.app.ui.theme.RedAccent
import cl.redcerca.app.ui.theme.SurfaceDark
import cl.redcerca.app.viewmodel.DetailViewModel
import cl.redcerca.app.viewmodel.HomeViewModel

private object Routes {
    const val HOME = "home"
    const val ROUTE_DETAIL = "route/{routeId}"
    const val STOP_DETAIL = "stop/{stopId}"

    fun routeDetail(routeId: String) = "route/$routeId"
    fun stopDetail(stopId: String) = "stop/$stopId"
}

@Composable
fun RedCercaApp(
    repository: TransportRepository,
    modifier: Modifier = Modifier
) {
    val navController = rememberNavController()
    val homeViewModel: HomeViewModel = viewModel(
        factory = HomeViewModelFactory(repository)
    )

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(
                Brush.radialGradient(
                    colors = listOf(RedAccent.copy(alpha = 0.07f), BackgroundDark),
                    radius = 1200f
                )
            )
            .background(
                Brush.verticalGradient(listOf(SurfaceDark, BackgroundDark))
            )
    ) {
        NavHost(
            navController = navController,
            startDestination = Routes.HOME,
            modifier = Modifier.fillMaxSize()
        ) {
            composable(Routes.HOME) {
                HomeScreen(
                    viewModel = homeViewModel,
                    onRouteClick = { route ->
                        navController.navigate(Routes.routeDetail(route.id))
                    },
                    onStopClick = { stop ->
                        navController.navigate(Routes.stopDetail(stop.id))
                    }
                )
            }

            composable(Routes.ROUTE_DETAIL) { entry ->
                val routeId = entry.arguments?.getString("routeId").orEmpty()
                val route = remember(routeId) { repository.getRouteById(routeId) }
                if (route != null) {
                    val detailViewModel: DetailViewModel = viewModel(
                        factory = DetailViewModelFactory(repository, route)
                    )
                    DetailScreen(
                        route = route,
                        viewModel = detailViewModel,
                        onBack = { navController.popBackStack() }
                    )
                }
            }

            composable(Routes.STOP_DETAIL) { entry ->
                val stopId = entry.arguments?.getString("stopId").orEmpty()
                StopDetailScreen(
                    stopId = stopId,
                    repository = repository,
                    onBack = { navController.popBackStack() },
                    onRouteClick = { route ->
                        navController.navigate(Routes.routeDetail(route.id))
                    }
                )
            }
        }
    }
}

private class HomeViewModelFactory(
    private val repository: TransportRepository
) : androidx.lifecycle.ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(HomeViewModel::class.java)) {
            return HomeViewModel(repository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

private class DetailViewModelFactory(
    private val repository: TransportRepository,
    private val route: BusRoute
) : androidx.lifecycle.ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(DetailViewModel::class.java)) {
            return DetailViewModel(repository, route) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

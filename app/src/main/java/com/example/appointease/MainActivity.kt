package com.example.appointease

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.Composable
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.example.appointease.models.UserRole
import com.example.appointease.ui.navigation.Screen
import com.example.appointease.ui.screens.*
import com.example.appointease.ui.theme.AppointEaseTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            AppointEaseTheme {
                AppointEaseNavigation()
            }
        }
    }
}

@Composable
fun AppointEaseNavigation() {
    val navController = rememberNavController()

    NavHost(navController = navController, startDestination = Screen.Login.route) {
        composable(Screen.Login.route) {
            LoginScreen(
                onLoginSuccess = { role ->
                    val destination = when (role) {
                        UserRole.CUSTOMER -> Screen.CustomerDashboard.route
                        UserRole.PROVIDER -> Screen.ProviderDashboard.route
                        UserRole.ADMIN -> Screen.AdminDashboard.route
                    }
                    navController.navigate(destination) {
                        popUpTo(Screen.Login.route) { inclusive = true }
                    }
                },
                onNavigateToRegister = {
                    navController.navigate(Screen.Register.route)
                }
            )
        }
        composable(Screen.Register.route) {
            RegisterScreen(
                onNavigateToLogin = {
                    navController.navigate(Screen.Login.route)
                }
            )
        }
        composable(Screen.CustomerDashboard.route) {
            CustomerDashboardScreen(
                onBrowseServices = {
                    navController.navigate(Screen.ServiceList.route)
                },
                onViewAppointments = {
                    navController.navigate(Screen.Appointments.route)
                },
                onLogout = {
                    navController.navigate(Screen.Login.route) {
                        popUpTo(0)
                    }
                }
            )
        }
        composable(Screen.ProviderDashboard.route) {
            ProviderDashboardScreen(
                onViewAppointments = {
                    navController.navigate(Screen.Appointments.route)
                },
                onManageServices = {
                    navController.navigate(Screen.ServiceList.route)
                },
                onAddService = {
                    navController.navigate(Screen.AddService.route)
                },
                onLogout = {
                    navController.navigate(Screen.Login.route) {
                        popUpTo(0)
                    }
                }
            )
        }
        composable(Screen.AdminDashboard.route) {
            AdminDashboardScreen(
                onLogout = {
                    navController.navigate(Screen.Login.route) {
                        popUpTo(0)
                    }
                }
            )
        }
        composable(Screen.ServiceList.route) {
            ServiceListScreen(
                onServiceClick = { serviceId ->
                    navController.navigate(Screen.ServiceDetails.createRoute(serviceId))
                },
                onBack = {
                    navController.popBackStack()
                }
            )
        }
        composable(Screen.AddService.route) {
            AddServiceScreen(
                onServiceAdded = {
                    navController.popBackStack()
                },
                onBack = {
                    navController.popBackStack()
                }
            )
        }
        composable(
            route = Screen.ServiceDetails.route,
            arguments = listOf(navArgument("serviceId") { type = NavType.StringType })
        ) { backStackEntry ->
            val serviceId = backStackEntry.arguments?.getString("serviceId") ?: ""
            ServiceDetailsScreen(
                serviceId = serviceId,
                onBookClick = { id: String ->
                    navController.navigate(Screen.Booking.createRoute(id))
                },
                onBack = {
                    navController.popBackStack()
                }
            )
        }
        composable(
            route = Screen.Booking.route,
            arguments = listOf(navArgument("serviceId") { type = NavType.StringType })
        ) { backStackEntry ->
            val serviceId = backStackEntry.arguments?.getString("serviceId") ?: ""
            BookingScreen(
                serviceId = serviceId,
                onBookingComplete = {
                    navController.navigate(Screen.Appointments.route) {
                        popUpTo(Screen.CustomerDashboard.route)
                    }
                },
                onBack = {
                    navController.popBackStack()
                }
            )
        }
        composable(Screen.Appointments.route) {
            AppointmentsScreen(
                onBack = {
                    navController.popBackStack()
                }
            )
        }
        composable(Screen.Profile.route) {
            ProfileScreen(
                onBack = {
                    navController.popBackStack()
                },
                onLogout = {
                    navController.navigate(Screen.Login.route) {
                        popUpTo(0)
                    }
                }
            )
        }
    }
}

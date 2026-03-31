package com.example.appointease.ui.navigation

sealed class Screen(val route: String) {
    object Login : Screen("login")
    object Register : Screen("register")
    object CustomerDashboard : Screen("customer_dashboard")
    object ProviderDashboard : Screen("provider_dashboard")
    object AdminDashboard : Screen("admin_dashboard")
    object ServiceList : Screen("service_list")
    object Appointments : Screen("appointments")
    object AddService : Screen("add_service")
    object Profile : Screen("profile")
    object ServiceDetails : Screen("service_details/{serviceId}") {
        fun createRoute(serviceId: String) = "service_details/$serviceId"
    }
    object Booking : Screen("booking/{serviceId}") {
        fun createRoute(serviceId: String) = "booking/$serviceId"
    }
}

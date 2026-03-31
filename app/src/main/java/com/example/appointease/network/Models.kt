package com.example.appointease.network

import com.example.appointease.models.User
import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass

@JsonClass(generateAdapter = true)
data class AuthResponse(
    val success: Boolean,
    val accessToken: String?,
    val user: NetworkUser?,
    val message: String?
)

@JsonClass(generateAdapter = true)
data class NetworkUser(
    @Json(name = "_id") val id: String,
    val name: String,
    val email: String,
    val role: String,
    val isVerified: Boolean,
    val profilePhoto: String?
)

@JsonClass(generateAdapter = true)
data class GenericResponse(
    val success: Boolean,
    val message: String?
)

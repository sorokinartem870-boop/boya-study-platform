package ru.boyastudy.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Book
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material.icons.filled.Logout
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch

private val Forest = Color(0xFF245B48)
private val Cream = Color(0xFFF6F4EC)
private val Ink = Color(0xFF20352C)
private val Muted = Color(0xFF718078)
private val PaleMint = Color(0xFFE6F0E9)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { BoyaStudyApp() }
    }
}

@Composable
private fun BoyaStudyApp() {
    val repository = remember { AuthRepository() }
    val scope = rememberCoroutineScope()
    var checking by remember { mutableStateOf(true) }
    var signedIn by remember { mutableStateOf(false) }
    var signup by remember { mutableStateOf(false) }
    var username by remember { mutableStateOf("") }
    var fullName by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var consent by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }

    LaunchedEffect(Unit) {
        signedIn = runCatching { repository.hasSession() }.getOrDefault(false)
        checking = false
    }

    MaterialTheme(colorScheme = lightColorScheme(primary = Forest, onPrimary = Color.White, background = Cream, surface = Color.White, onSurface = Ink)) {
        Surface(Modifier.fillMaxSize(), color = Cream) {
            when {
                checking -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = Forest)
                }
                signedIn -> Dashboard(onSignOut = {
                    scope.launch {
                        busy = true
                        runCatching { repository.signOut() }
                            .onSuccess { signedIn = false; message = "" }
                            .onFailure { message = it.message ?: "Не удалось выйти." }
                        busy = false
                    }
                })
                else -> {
                    BackHandler(enabled = signup) { signup = false; message = "" }
                    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp, vertical = 30.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Spacer(Modifier.height(18.dp))
                        Box(Modifier.size(76.dp).background(Forest, RoundedCornerShape(24.dp)), contentAlignment = Alignment.Center) {
                            Text("文", color = Color.White, fontSize = 38.sp, fontWeight = FontWeight.Bold)
                        }
                        Spacer(Modifier.height(20.dp))
                        Text("boya study", color = Ink, fontSize = 30.sp, fontWeight = FontWeight.Bold)
                        Text("中文学习 · Учим китайский спокойно и уверенно", color = Muted, fontSize = 13.sp)
                        Spacer(Modifier.height(28.dp))
                        Card(Modifier.fillMaxWidth(), shape = RoundedCornerShape(28.dp), colors = CardDefaults.cardColors(containerColor = Color.White), elevation = CardDefaults.cardElevation(2.dp)) {
                            Column(Modifier.padding(22.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    TextButton(onClick = { signup = false; message = "" }, modifier = Modifier.weight(1f)) {
                                        Text("Войти", color = if (!signup) Forest else Muted, fontWeight = FontWeight.Bold)
                                    }
                                    TextButton(onClick = { signup = true; message = "" }, modifier = Modifier.weight(1f)) {
                                        Text("Регистрация", color = if (signup) Forest else Muted, fontWeight = FontWeight.Bold)
                                    }
                                }
                                Text(if (signup) "Создать аккаунт" else "С возвращением!", fontSize = 23.sp, color = Ink, fontWeight = FontWeight.Bold)
                                Text(if (signup) "Начни свой путь в китайском языке." else "Войди, чтобы продолжить обучение.", color = Muted, fontSize = 14.sp)
                                if (signup) OutlinedTextField(fullName, { fullName = it }, label = { Text("Как тебя зовут") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                                OutlinedTextField(username, { username = it }, label = { Text("Логин") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                                OutlinedTextField(password, { password = it }, label = { Text("Пароль") }, singleLine = true, visualTransformation = PasswordVisualTransformation(), modifier = Modifier.fillMaxWidth())
                                if (signup) Row(verticalAlignment = Alignment.CenterVertically) {
                                    Checkbox(checked = consent, onCheckedChange = { consent = it })
                                    Text("Я согласен(на) с политикой конфиденциальности", color = Muted, fontSize = 12.sp)
                                }
                                if (message.isNotBlank()) Text(message, color = if (message.startsWith("Готово")) Forest else Color(0xFF9A4A3F), fontSize = 13.sp)
                                Button(onClick = {
                                    val cleanUsername = username.trim().lowercase()
                                    when {
                                        !cleanUsername.matches(Regex("^[a-z0-9._-]{3,24}$")) -> message = "Логин: от 3 до 24 символов — латинские буквы, цифры, точка, дефис или подчёркивание."
                                        password.length < 6 -> message = "Проверь пароль: нужно не менее 6 символов."
                                        signup && (fullName.trim().length < 2 || !consent) -> message = "Укажи имя и подтверди согласие с политикой конфиденциальности."
                                        else -> scope.launch {
                                            busy = true
                                            message = ""
                                            runCatching {
                                                if (signup) repository.signUp(cleanUsername, fullName, password)
                                                else repository.signIn(cleanUsername, password)
                                            }.onSuccess {
                                                if (repository.hasSession()) {
                                                    signedIn = true
                                                    message = "Готово! Вход выполнен."
                                                } else {
                                                    message = "Аккаунт создан. Если вход не выполнен, проверь настройки подтверждения email в Supabase."
                                                }
                                            }.onFailure { message = it.message ?: "Не удалось выполнить действие. Проверь интернет и данные." }
                                            busy = false
                                        }
                                    }
                                }, enabled = !busy, modifier = Modifier.fillMaxWidth().height(52.dp), shape = RoundedCornerShape(16.dp), colors = ButtonDefaults.buttonColors(containerColor = Forest)) {
                                    if (busy) CircularProgressIndicator(Modifier.size(20.dp), color = Color.White, strokeWidth = 2.dp)
                                    else Text(if (signup) "Создать аккаунт" else "Войти", fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                        Spacer(Modifier.height(20.dp))
                        Text("30 уроков · карточки · практика · личный прогресс", color = Muted, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}

@Composable
private fun Dashboard(onSignOut: () -> Unit) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(22.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("ТВОЁ ПРОСТРАНСТВО", color = Muted, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                Text("你好!", color = Ink, fontSize = 30.sp, fontWeight = FontWeight.Bold)
                Text("Продолжим изучать китайский?", color = Muted)
            }
            Box(Modifier.size(54.dp).background(PaleMint, CircleShape), contentAlignment = Alignment.Center) {
                Icon(Icons.Default.Person, contentDescription = null, tint = Forest)
            }
        }
        Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = Forest)) {
            Column(Modifier.padding(22.dp)) {
                Text("ТВОЙ ПУТЬ В КИТАЙСКОМ", color = Color.White.copy(alpha = .8f), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                Text("Начни с первого урока", color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(8.dp))
                Text("30 авторских уроков, новые слова и короткая практика каждый день.", color = Color.White.copy(alpha = .9f))
                Spacer(Modifier.height(18.dp))
                Button(onClick = {}, colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Forest)) {
                    Icon(Icons.Default.Book, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("Открыть уроки")
                }
            }
        }
        Text("БЫСТРЫЙ ДОСТУП", color = Muted, fontSize = 11.sp, fontWeight = FontWeight.Bold)
        listOf(
            Triple(Icons.Default.Layers, "Карточки", "Повторяй китайские слова"),
            Triple(Icons.Default.Headphones, "Аудирование", "Тренируй понимание речи"),
            Triple(Icons.Default.Mic, "Произношение", "Практикуй звуки и тоны")
        ).forEach { (icon, title, subtitle) ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(18.dp)) {
                Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(icon, contentDescription = null, tint = Forest)
                    Spacer(Modifier.width(14.dp))
                    Column {
                        Text(title, color = Ink, fontWeight = FontWeight.Bold)
                        Text(subtitle, color = Muted, fontSize = 13.sp)
                    }
                }
            }
        }
        Button(onClick = onSignOut, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = Forest)) {
            Icon(Icons.Default.Logout, contentDescription = null)
            Spacer(Modifier.width(8.dp))
            Text("Выйти из аккаунта")
        }
    }
}

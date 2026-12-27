import "../style.css";
import { loginUser, getCurrentUser, registerUser, logoutUser } from "./api.js";

const authForm = document.querySelector("#login-form");
const tabs = document.querySelector("#tabs");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const message = document.querySelector("#message");
const loginTab = document.querySelector("#login-tab");
const registerTab = document.querySelector("#register-tab");

const pageTitle = document.querySelector("h1");
const submitButton = authForm.querySelector('button[type="submit"]');
const buttonLogout = document.querySelector("#logout");
const profile = document.querySelector("#profile");
const profileEmail = document.querySelector("#user-info");

let authMode = "login";

// Функции для сообщений и отображения экранов

function showMessage(text, type) {
	message.classList.remove("success", "error");
	message.textContent = text;
	message.classList.add(type);
}

function clearMessage() {
	message.classList.remove("success", "error");
	message.textContent = "";
}

function showProfile(user) {
	tabs.hidden = true;
	authForm.hidden = true;
	profile.hidden = false;
	profileEmail.textContent = user.user.email;
}

function showLoginForm() {
	pageTitle.textContent = "Вход в аккаунт";

	submitButton.textContent = "Войти";
	authMode = "login";
	password.autocomplete = "current-password";
	clearMessage();
}

function showRegisterForm() {
	pageTitle.textContent = "Регистрация аккаунта";

	submitButton.textContent = "Зарегистрироваться";
	authMode = "register";
	password.autocomplete = "new-password";

	clearMessage();
}

// Восстановление сессии по сохранённому токену

async function checkAuth() {
	const token = localStorage.getItem("accessToken");

	if (token !== null) {
		try {
			const user = await getCurrentUser(token);

			showProfile(user);
		} catch {
			localStorage.removeItem("accessToken");
		}
	}
}

// Обработка отправки формы: вход или регистрация

authForm.addEventListener("submit", async (event) => {
	event.preventDefault();

	if (email.value.trim() === "" || password.value.trim() === "") {
		showMessage("Заполните все обязательные поля", "error");
		return;
	}

	if (authMode === "login") {
		try {
			const token = await loginUser(email.value.trim(), password.value);

			const user = await getCurrentUser(token);

			localStorage.setItem("accessToken", token);

			showProfile(user);
			showMessage("Вы успешно вошли в аккаунт!", "success");
		} catch (error) {
			if (error.code === "INVALID_CREDENTIALS") {
				showMessage("Неверный логин или пароль", "error");
			} else {
				showMessage("Не удалось войти. Попробуйте позже.", "error");
			}
		}
	} else {
		if (!email.validity.valid) {
			showMessage("Некорректная почта", "error");
			return;
		}

		if (password.value.length < 8 || password.value.length > 128) {
			showMessage("Пароль должен содержать от 8 до 128 символов", "error");
			return;
		}

		const userData = {
			email: email.value.trim(),
			password: password.value,
		};
		try {
			const result = await registerUser(userData);

			showLoginForm();

			showMessage(
				`${result.user.email}, вы успешно зарегистрировались! Теперь можете войти.`,
				"success",
			);
		} catch (error) {
			if (error.code === "EMAIL_TAKEN") {
				showMessage(error.message, "error");
			} else {
				showMessage(
					"Не удалось зарегистрироваться. Попробуйте позже.",
					"error",
				);
			}
		}
	}
});

// Переключение вкладок и выход из аккаунта

loginTab.addEventListener("click", showLoginForm);

registerTab.addEventListener("click", showRegisterForm);

buttonLogout.addEventListener("click", async () => {
	const token = localStorage.getItem("accessToken");
	try {
		await logoutUser(token);
	} catch (error) {
		showMessage("Не удалось выйти из аккаунта. Попробуйте еще раз.", "error");
		return;
	}

	profile.hidden = true;
	authForm.hidden = false;
	tabs.hidden = false;
	clearMessage();

	email.value = "";
	password.value = "";

	localStorage.removeItem("accessToken");
});

// Начальное состояние страницы и проверка сессии

showLoginForm();

checkAuth();

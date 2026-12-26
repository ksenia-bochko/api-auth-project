import "../style.css";
import { loginUser, getCurrentUser, registerUser, logoutUser } from "./api.js";

const form = document.querySelector("#login-form");
const tabs = document.querySelector("#tabs");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const message = document.querySelector("#message");
const loginTab = document.querySelector("#login-tab");
const registerTab = document.querySelector("#register-tab");

const h1 = document.querySelector("h1");
const buttonSubmit = form.querySelector('button[type="submit"]');
const buttonLogout = document.querySelector("#logout");
const profile = document.querySelector("#profile");
const userInfo = document.querySelector("#user-info");

let mode = "login";

function showMessage(text, type) {
	message.classList.remove("success", "error");
	message.textContent = text;
	message.classList.add(type);
}

form.addEventListener("submit", async (event) => {
	event.preventDefault();

	if (email.value.trim() === "" || password.value.trim() === "") {
		showMessage("Заполните все обязательные поля", "error");
		return;
	}

	if (mode === "login") {
		const userLogin = email.value;
		const userPassword = password.value;

		try {
			const token = await loginUser(userLogin, userPassword);

			const user = await getCurrentUser(token);

			localStorage.setItem("accessToken", token);

			tabs.hidden = true;
			form.hidden = true;
			profile.hidden = false;

			userInfo.textContent = `${user.user.email}`;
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
			email: email.value,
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

function showLoginForm() {
	h1.textContent = "Вход в аккаунт";

	buttonSubmit.textContent = "Войти";
	mode = "login";
	message.classList.remove("success", "error");
	message.textContent = "";
}

function showRegisterForm() {
	h1.textContent = "Регистрация аккаунта";

	buttonSubmit.textContent = "Зарегистрироваться";

	mode = "register";

	message.classList.remove("success", "error");
	message.textContent = "";
}

loginTab.addEventListener("click", () => {
	showLoginForm();
});

registerTab.addEventListener("click", () => {
	showRegisterForm();
});

buttonLogout.addEventListener("click", async () => {
	const token = localStorage.getItem("accessToken");
	try {
		await logoutUser(token);
	} catch (error) {
		showMessage("Не удалось выйти из аккаунта. Попробуйте еще раз.", "error");
		return;
	}

	profile.hidden = true;
	form.hidden = false;
	tabs.hidden = false;
	message.classList.remove("success", "error");
	message.textContent = "";

	email.value = "";
	password.value = "";

	localStorage.removeItem("accessToken");
});

showLoginForm();

async function checkAuth() {
	const token = localStorage.getItem("accessToken");

	if (token !== null) {
		try {
			const user = await getCurrentUser(token);

			tabs.hidden = true;
			form.hidden = true;
			profile.hidden = false;

			userInfo.textContent = `${user.user.email}`;
		} catch {
			localStorage.removeItem("accessToken");
		}
	}
}

checkAuth();

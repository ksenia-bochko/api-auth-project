// Обрабатывает ответ API и преобразует ошибки сервера

export async function handleResponse(response) {
	if (!response.ok) {
		let errorData;

		try {
			errorData = await response.json();
		} catch {
			throw new Error(`HTTP ошибка! Статус: ${response.status}`);
		}

		const error = new Error(
			errorData.message || `HTTP ошибка! Статус: ${response.status}`,
		);

		error.code = errorData.error;

		throw error;
	}

	if (response.status === 204) {
		return null;
	}

	return response.json();
}

// Запросы для входа, регистрации, профиля и выхода

export async function loginUser(email, password) {
	const response = await fetch("https://cube-platform.ru/api/v1/auth/login", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ email, password }),
	});

	const data = await handleResponse(response);

	return data.token;
}

export async function getCurrentUser(token) {
	const response = await fetch("https://cube-platform.ru/api/v1/me", {
		method: "GET",
		headers: {
			Authorization: `Bearer ${token}`,
		},
	});

	return handleResponse(response);
}

export async function registerUser(userData) {
	const response = await fetch(
		"https://cube-platform.ru/api/v1/auth/register",
		{
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(userData),
		},
	);

	return handleResponse(response);
}

export async function logoutUser(token) {
	const response = await fetch("https://cube-platform.ru/api/v1/auth/logout", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${token}`,
		},
	});

	await handleResponse(response);
}

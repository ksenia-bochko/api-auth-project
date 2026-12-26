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

	return await response.json();
}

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

	const data = await handleResponse(response);

	return data;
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

	const data = await handleResponse(response);

	return data;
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

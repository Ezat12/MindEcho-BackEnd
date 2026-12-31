const login = async (data: { email: string; password: string }) => {
  const response = await fetch("http://localhost:3030/api/v1/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(
      `Login to ${data.email} failed: ${response.status} - ${error}`,
    );
  }

  const result = await response.json();

  return result;
};

const result = await Promise.all([
  login({ email: "ezat@gmail.com", password: "123456" }),
  login({ email: "ali@gmail.com", password: "12345678" }),
]);

console.log(result[0]);
console.log(result[1]);

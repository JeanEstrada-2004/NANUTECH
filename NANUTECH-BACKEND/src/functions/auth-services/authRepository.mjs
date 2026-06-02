// Fallback local provisional para desarrollo y pruebas.
// No reemplaza un origen real de identidades como Cognito.
const initialUsers = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    email: "test@test.com",
    password: "123456",
    role: "admin",
    nombres: "Jimena",
    apellidos: "Rodriguez",
    estado: "ACTIVO",
    attempts: 0,
    locked: false,
    resetCode: null,
  },
  {
    id: "00000000-0000-4000-8000-000000000001",
    email: "admin@nanutech.com",
    password: "123456",
    role: "admin",
    nombres: "Jimena",
    apellidos: "Rodriguez",
    estado: "ACTIVO",
    attempts: 0,
    locked: false,
    resetCode: null,
  },
  {
    id: "00000000-0000-4000-8000-000000000011",
    email: "chofer@test.com",
    password: "123456",
    role: "chofer",
    nombres: "Carlos",
    apellidos: "Mendoza",
    estado: "ACTIVO",
    attempts: 0,
    locked: false,
    resetCode: null,
  },
  {
    id: "00000000-0000-4000-8000-000000000011",
    email: "chofer@nanutech.com",
    password: "123456",
    role: "chofer",
    nombres: "Carlos",
    apellidos: "Mendoza",
    estado: "ACTIVO",
    attempts: 0,
    locked: false,
    resetCode: null,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    email: "gerente@test.com",
    password: "123456",
    role: "gerente",
    nombres: "Laura",
    apellidos: "Vasquez",
    estado: "ACTIVO",
    attempts: 0,
    locked: false,
    resetCode: null,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    email: "gerente@nanutech.com",
    password: "123456",
    role: "gerente",
    nombres: "Laura",
    apellidos: "Vasquez",
    estado: "ACTIVO",
    attempts: 0,
    locked: false,
    resetCode: null,
  },
];

let users = initialUsers.map((user) => ({ ...user }));

export const getUserByEmail = async (email) => {
  return users.find((u) => u.email === email);
};

export const incrementAttempts = async (email) => {
  const user = users.find((u) => u.email === email);
  if (user) user.attempts++;
};

export const getAttempts = async (email) => {
  const user = users.find((u) => u.email === email);
  return user?.attempts || 0;
};

export const resetAttempts = async (email) => {
  const user = users.find((u) => u.email === email);
  if (user) user.attempts = 0;
};

export const lockUser = async (email) => {
  const user = users.find((u) => u.email === email);
  if (user) user.locked = true;
};

export const setResetCode = async (email, code) => {
  const user = users.find((u) => u.email === email);
  if (user) user.resetCode = code;
};

export const getResetCode = async (email) => {
  const user = users.find((u) => u.email === email);
  return user?.resetCode || null;
};

export const clearResetCode = async (email) => {
  const user = users.find((u) => u.email === email);
  if (user) user.resetCode = null;
};

export const updatePassword = async (email, newPassword) => {
  const user = users.find((u) => u.email === email);
  if (user) user.password = newPassword;
};

export const resetUsersState = async () => {
  users = initialUsers.map((user) => ({ ...user }));
};

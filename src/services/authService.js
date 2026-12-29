import { supabase } from "../lib/supabase";

function check({ data, error }) {
  if (error) throw error;
  return data;
}

export const toUser = (u) => {
  const details = u.user_metadata || {};
  return {
    id: u.id,
    email: u.email,
    name: details.name || u.email.split("@")[0],
  };
};

export const me = async () => {
  const { session } = check(await supabase.auth.getSession());
  if (!session)
    throw Object.assign(new Error("Not logged in"), { status: 401 });
  return { user: toUser(session.user) };
};

export const login = async ({ email, password }) =>
  check(await supabase.auth.signInWithPassword({ email, password }));

export const register = async ({ name, email, password }) =>
  check(
    await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    }),
  );

export const logout = async () => check(await supabase.auth.signOut());

export const resetPassword = async ({ email, password }) =>
  password
    ? check(await supabase.auth.updateUser({ password }))
    : check(
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        }),
      );

import '../config/env';

export interface User {
  username: string;
  password: string;
}

const password = process.env.PASSWORD ?? 'secret_sauce';

export const users = {
  standard: { username: process.env.STANDARD_USER ?? 'standard_user', password },
  lockedOut: { username: 'locked_out_user', password },
  problem: { username: 'problem_user', password },
  invalid: { username: 'not_a_user', password: 'wrong_password' },
} satisfies Record<string, User>;

/** Users who can sign in; the `setup` project saves a session for each so `loggedIn` can skip the login form. */
export const sessionUsers: readonly User[] = [users.standard, users.problem];

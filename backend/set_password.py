"""Create the password hash for backend/.env.

Run this in a terminal, type the password when asked (it is not shown),
then copy the printed line into backend/.env as APP_PASSWORD_HASH=...
The plain password is never saved anywhere.
"""

import getpass
import hashlib
import secrets

ITERATIONS = 310_000


def make_hash(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)
    return f"pbkdf2_sha256${ITERATIONS}${salt.hex()}${digest.hex()}"


if __name__ == "__main__":
    first = getpass.getpass("New password: ")
    second = getpass.getpass("Type it again: ")
    if first != second:
        raise SystemExit("Passwords do not match. Nothing printed.")
    if len(first) < 6:
        raise SystemExit("Use at least 6 characters. Nothing printed.")
    print("\nCopy this line into backend/.env:\n")
    print(f"APP_PASSWORD_HASH={make_hash(first)}")

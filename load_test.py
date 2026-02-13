import requests
import random
import time
import threading

BASE_URL = "http://localhost:8000/api/leaderboard"

def submit_score():
    while True:
        user_id = random.randint(1, 1000000)
        score = random.randint(1, 1000)

        try:
            start = time.time()
            response = requests.post(
                f"{BASE_URL}/submit",
                json={"user_id": user_id, "score": score}
            )
            end = time.time()

            print(
                f"[SUBMIT] User {user_id} | "
                f"Status {response.status_code} | "
                f"{(end - start) * 1000:.2f} ms"
            )
        except Exception as e:
            print("Submit error:", e)

        time.sleep(0.05)


def fetch_top():
    while True:
        try:
            start = time.time()
            response = requests.get(f"{BASE_URL}/top")
            end = time.time()

            print(
                f"[TOP] Status {response.status_code} | "
                f"{(end - start) * 1000:.2f} ms"
            )
        except Exception as e:
            print("Top error:", e)

        time.sleep(0.1)


def fetch_rank():
    while True:
        user_id = random.randint(1, 1000000)
        try:
            start = time.time()
            response = requests.get(f"{BASE_URL}/rank/{user_id}")
            end = time.time()

            print(
                f"[RANK] User {user_id} | "
                f"Status {response.status_code} | "
                f"{(end - start) * 1000:.2f} ms"
            )
        except Exception as e:
            print("Rank error:", e)

        time.sleep(0.1)


if __name__ == "__main__":
    print("Starting load simulation...\n")

    threads = []

    for _ in range(5):
        t = threading.Thread(target=submit_score)
        t.start()
        threads.append(t)

    for _ in range(3):
        t = threading.Thread(target=fetch_top)
        t.start()
        threads.append(t)

    for _ in range(3):
        t = threading.Thread(target=fetch_rank)
        t.start()
        threads.append(t)

    for t in threads:
        t.join()
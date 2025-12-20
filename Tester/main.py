from utils.git_manager import GitManager

def start_engine(url):
    manager = GitManager()
    result = manager.clone_repo(url)
    print(f"Result: {result}")

if __name__ == "__main__":
    sample_url = "https://github.com/FarukKuz/42_get_next_line"
    start_engine(sample_url)
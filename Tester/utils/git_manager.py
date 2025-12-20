import os
from git import Repo
import shutil

class GitManager:
    def __init__(self, storage_path="/app/storage"):
        self.storage_path = storage_path

    def clone_repo(self, repo_url):
        try:
            # Proje ismini URL'den çek (örn: libft)
            project_name = repo_url.split('/')[-1].replace('.git', '')
            target_path = os.path.join(self.storage_path, project_name)

            # Eğer klasör varsa önce temizle (Taze bir test için)
            if os.path.exists(target_path):
                shutil.rmtree(target_path)

            print(f"Cloning {repo_url} into {target_path}...")
            Repo.clone_from(repo_url, target_path)
            
            return {"status": "SUCCESS", "path": target_path, "project": project_name}
        except Exception as e:
            return {"status": "FAILURE", "error": str(e)}
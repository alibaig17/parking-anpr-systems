import os
import random
import shutil

IMAGES_DIR = r"C:\Users\Ali Baig\Desktop\parking_app\data\plates\Indian_Number_Plates\Sample_Images"
LABELS_DIR = r"C:\Users\Ali Baig\Desktop\parking_app\data\plates\labels"
OUTPUT_DIR = r"C:\Users\Ali Baig\Desktop\parking_app\data\plates\dataset"

# Supported image extensions
extensions = ('.jpg', '.jpeg', '.png', '.bmp')

# 80/20 split
TRAIN_RATIO = 0.8

# Make folders
for split in ["train", "valid"]:
    os.makedirs(os.path.join(OUTPUT_DIR, split, "images"), exist_ok=True)
    os.makedirs(os.path.join(OUTPUT_DIR, split, "labels"), exist_ok=True)

all_images = [f for f in os.listdir(IMAGES_DIR) if f.lower().endswith(extensions)]
random.shuffle(all_images)

split_idx = int(len(all_images) * TRAIN_RATIO)
train_images = all_images[:split_idx]
valid_images = all_images[split_idx:]

def copy_files(img_list, split):
    for img_name in img_list:
        base = os.path.splitext(img_name)[0]
        label_name = base + ".txt"

        img_src = os.path.join(IMAGES_DIR, img_name)
        lbl_src = os.path.join(LABELS_DIR, label_name)
        img_dest = os.path.join(OUTPUT_DIR, split, "images", img_name)
        lbl_dest = os.path.join(OUTPUT_DIR, split, "labels", label_name)

        if os.path.exists(img_src) and os.path.exists(lbl_src):
            shutil.copy(img_src, img_dest)
            shutil.copy(lbl_src, lbl_dest)

copy_files(train_images, "train")
copy_files(valid_images, "valid")

print("✅ Fixed dataset split. Check train/images again.")

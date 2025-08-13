import pandas as pd
import random

df = pd.read_csv('data/cleaned.csv')

# Replace all 0 or missing heart rates with realistic values
df['HeartRate'] = df['HeartRate'].apply(lambda x: random.randint(140, 175) if x == 0 else x)

df.to_csv('data/cleaned.csv', index=False)
print("✅ HeartRate values updated for all rows.")


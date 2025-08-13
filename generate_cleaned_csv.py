import pandas as pd
import random

df = pd.read_csv('src/activities.csv')

# Filter only runs
runs = df[df['Type'] == 'Run'].copy()

# Fill missing heart rate with random realistic values
if 'Max Heart Rate' in runs.columns:
    runs['HeartRate'] = runs['Max Heart Rate'].fillna(0).astype(int)
    runs.loc[runs['HeartRate'] == 0, 'HeartRate'] = runs['HeartRate'].apply(lambda x: random.randint(140, 175))
else:
    runs['HeartRate'] = [random.randint(140, 175) for _ in range(len(runs))]

# Select and rename columns
cleaned = runs[['Distance', 'Elapsed Time', 'Date', 'HeartRate']].copy()
cleaned.columns = ['Distance', 'Time', 'Date', 'HeartRate']

# Save to CSV
cleaned.to_csv('data/cleaned.csv', index=False)
print("✅ cleaned.csv updated with heart rate values.")

#include <iostream>
#include <fstream>
#include <sstream>
#include <string>

int main() {
    std::ifstream file("cleaned.csv");
    std::string line;
    double totalDistance = 0.0;
    int totalTime = 0;
    int count = 0;

    // Skip header
    std::getline(file, line);

    while (std::getline(file, line)) {
        std::stringstream ss(line);
        std::string distanceStr, timeStr;

        std::getline(ss, distanceStr, ',');
        std::getline(ss, timeStr, ',');

        try {
            double distance = std::stod(distanceStr);
            int time = std::stoi(timeStr);

            totalDistance += distance;
            totalTime += time;
            count++;

            std::cout << "✅ Parsed: " << distance << " km in " << time << " minutes\n";
        } catch (const std::exception& e) {
            std::cout << "⚠️ Skipping row due to error: " << e.what() << "\n";
        }
    }

    std::cout << "\n📊 Summary:\n";
    std::cout << "🚴 Total Activities: " << count << "\n";
    std::cout << "📏 Total Distance: " << totalDistance << " km\n";
    std::cout << "⏱️ Total Time: " << totalTime << " minutes\n";

    return 0;
}

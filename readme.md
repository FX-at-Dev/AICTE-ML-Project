# 💊 AI Generic Medicine Finder

[![Python Version](https://img.shields.io/badge/python-3.7%2B-blue.svg)](https://www.python.org/downloads/)
[![Flask](https://img.shields.io/badge/flask-latest-green.svg)](https://flask.palletsprojects.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> Discover affordable generic alternatives to expensive branded medicines instantly using our advanced AI matching system.

## 📖 Overview

The **AI Generic Medicine Finder** is a web application designed to help users find cost-effective generic alternatives to branded medications. By leveraging Machine Learning (TF-IDF and Cosine Similarity), the application intelligently handles spelling mistakes and fuzzy matches to ensure users find the right medicine. If a medicine is not found in the local database, the system automatically falls back to the Wikipedia API to fetch relevant information.

## ✨ Key Features

- 🔍 **Smart AI Search**: Uses Natural Language Processing (TF-IDF) to find the closest medicine matches, even with typos.
- 🌐 **Web Fallback Integration**: Automatically queries Wikipedia for medicine details if local database matches are insufficient.
- 🎲 **Explore Mode**: Discover random medicines, their generic names, and primary uses through an interactive UI.
- 📱 **Responsive Modern UI**: A clean, accessible, and mobile-friendly interface built with Vanilla JS and custom CSS.
- ⚡ **Fast & Lightweight**: Powered by a lightweight Flask backend for rapid response times.

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your system:
- [Python 3.7+](https://www.python.org/downloads/)
- Git

### Installation

1. **Clone the repository**
   `ash
   git clone https://github.com/yourusername/ai-generic-medicine-finder.git
   cd ai-generic-medicine-finder
   `

2. **Create a virtual environment** (Recommended)
   `ash
   python -m venv .venv
   # On Windows:
   .venv\Scripts\activate
   # On macOS/Linux:
   source .venv/bin/activate
   `

3. **Install dependencies**
   `ash
   pip install flask pandas scikit-learn requests
   `

4. **Generate the local dataset**
   Run the data generation script to create the initial medicine database:
   `ash
   python generate_data.py
   `

5. **Start the application**
   `ash
   python app.py
   `

6. **Open in Browser**
   Navigate to http://localhost:5000 in your web browser.

## 💻 Usage

1. Enter the name of a branded medicine (e.g., "Dolo", "Augmentin") in the search bar.
2. Click **Search** or press Enter.
3. The AI will analyze your input and display the closest generic alternatives, their uses, and a match confidence score.
4. If the medicine isn't in the local database, the app will fetch a summary directly from Wikipedia.
5. Use the **Explore Medicines** section to discover random medications and learn about their generic equivalents.

## 📁 Project Structure

`	ext
├── app.py                 # Main Flask application and ML logic
├── generate_data.py       # Script to generate the local medicine dataset
├── requirements.txt       # Python dependencies
├── static/
│   ├── script.js          # Frontend interactivity and API calls
│   └── style.css          # Custom styling and animations
├── templates/
│   └── index.html         # Main UI structure
└── readme.md              # Project documentation
`

## 🤝 Contributing

Contributions are welcome! If you'd like to improve the AI matching, add more medicines to the dataset, or enhance the UI:

1. Fork the repository.
2. Create a new branch (git checkout -b feature/AmazingFeature).
3. Commit your changes (git commit -m 'Add some AmazingFeature').
4. Push to the branch (git push origin feature/AmazingFeature).
5. Open a Pull Request.

Please ensure your code follows the existing style and includes appropriate comments.

## 🆘 Support

If you encounter any issues or have questions, please [open an issue](https://github.com/yourusername/ai-generic-medicine-finder/issues) on GitHub.

## ⚠️ Disclaimer

**This tool is for informational purposes only and does not constitute medical advice.** Always consult a qualified healthcare professional or pharmacist before changing medications or starting new treatments.

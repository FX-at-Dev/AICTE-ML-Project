import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from flask import Flask, request, jsonify, render_template
import requests
import csv
import os

app = Flask(__name__)

# Keep these global so we don't have to reload the model on every single request
df = None
vectorizer = None
tfidf_matrix = None

def load_data_and_train():
    """Loads the CSV dataset and trains the TF-IDF model."""
    global df, vectorizer, tfidf_matrix
    try:
        df = pd.read_csv('medicines_dataset.csv')
        print(f"Successfully loaded {len(df)} medicines from database.")
    except FileNotFoundError:
        # Fallback just in case the CSV gets deleted or isn't created yet
        print("Error: medicines_dataset.csv not found. Using fallback.")
        df = pd.DataFrame({
            'BrandName': ['Dolo 650', 'Crocin'],
            'GenericName': ['Paracetamol', 'Paracetamol'],
            'Uses': ['Fever, Pain Relief', 'Fever, Pain Relief']
        })
    
    # Using character n-grams works better for spelling mistakes in medicine names
    vectorizer = TfidfVectorizer(analyzer='char_wb', ngram_range=(2, 4))
    combined_text = df['BrandName'].str.lower() + " " + df['GenericName'].str.lower()
    tfidf_matrix = vectorizer.fit_transform(combined_text)

# Load everything up when the server starts
load_data_and_train()

def find_generic_medicine(query, threshold=0.25):
    """Finds the closest matching medicine using Cosine Similarity."""
    query_vec = vectorizer.transform([query.lower()])
    similarities = cosine_similarity(query_vec, tfidf_matrix).flatten()
    
    best_match_idx = similarities.argmax()
    best_score = similarities[best_match_idx]
    
    # Only return a match if we're reasonably confident
    if best_score >= threshold:
        return df.iloc[best_match_idx], best_score
    return None, 0

def fetch_from_web(medicine_name):
    """Searches Wikipedia API for medicine info if not in local DB."""
    # Wikipedia API requires a User-Agent now, otherwise it throws a 403 Forbidden
    headers = {
        'User-Agent': 'MedicineFinderApp/1.0 (https://github.com/yourusername/medicine-finder; your@email.com)'
    }
    try:
        # Try searching with "medication" first to get better medical results
        search_url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={medicine_name} medication&utf8=&format=json"
        res = requests.get(search_url, headers=headers, timeout=5).json()
        results = res.get('query', {}).get('search', [])
        
        # If no results, try without the "medication" keyword
        if not results:
            search_url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={medicine_name}&utf8=&format=json"
            res = requests.get(search_url, headers=headers, timeout=5).json()
            results = res.get('query', {}).get('search', [])
            
        if results:
            title = results[0]['title']
            # Fetch the actual summary of the page
            summary_url = f"https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro&explaintext&titles={title}&format=json"
            sum_res = requests.get(summary_url, headers=headers, timeout=5).json()
            pages = sum_res.get('query', {}).get('pages', {})
            
            for page_id in pages:
                extract = pages[page_id].get('extract', '')
                if extract:
                    # Just grab the first sentence as the primary use, usually good enough
                    uses = extract.split('. ')[0] + '.'
                    return {
                        "BrandName": medicine_name.title(),
                        "GenericName": title,
                        "Uses": uses
                    }
    except Exception as e:
        print(f"Web search error: {e}")
    return None

def add_to_db_and_retrain(new_med):
    """Appends new medicine to CSV and reloads the ML model."""
    csv_file = 'medicines_dataset.csv'
    file_exists = os.path.isfile(csv_file)
    
    # Append the new data to our local database
    with open(csv_file, mode='a', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=["BrandName", "GenericName", "Uses"])
        if not file_exists:
            writer.writeheader()
        writer.writerow(new_med)
    
    # Retrain the model so it knows about the new medicine immediately
    load_data_and_train()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/search', methods=['POST'])
def search():
    data = request.get_json()
    query = data.get('query', '')
    
    if not query:
        return jsonify({'error': 'Please provide a medicine name.'}), 400
        
    match, score = find_generic_medicine(query)
    
    if match is not None:
        # Found it locally!
        return jsonify({
            'found': True,
            'brand_name': match['BrandName'],
            'generic_name': match['GenericName'],
            'uses': match['Uses'],
            'confidence': round(score * 100),
            'source': 'database'
        })
    else:
        # Not found locally, let's try the web fallback
        new_med = fetch_from_web(query)
        if new_med:
            add_to_db_and_retrain(new_med)
            return jsonify({
                'found': True,
                'brand_name': new_med['BrandName'],
                'generic_name': new_med['GenericName'],
                'uses': new_med['Uses'],
                'confidence': 100,
                'source': 'web'
            })
        else:
            # Completely unknown
            return jsonify({
                'found': False,
                'message': 'No close match found in our database or on the web.'
            })

@app.route('/api/random', methods=['GET'])
def get_random_medicines():
    # Grab 6 random medicines to display on the home page grid
    random_sample = df.sample(n=6)
    medicines = []
    for _, row in random_sample.iterrows():
        medicines.append({
            'brand_name': row['BrandName'],
            'generic_name': row['GenericName'],
            'uses': row['Uses']
        })
    return jsonify({'medicines': medicines})

if __name__ == '__main__':
    # TODO: Turn off debug mode before deploying to production
    app.run(debug=True, port=5000)

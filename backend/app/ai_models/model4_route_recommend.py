import networkx as nx

def build_coimbatore_graph():
    G = nx.DiGraph()

    # Weighted edges = approximate travel time in minutes
    edges = [
        ("Gandhipuram", "Lakshmi Mills", 6),
        ("Lakshmi Mills", "Peelamedu", 7),
        ("Peelamedu", "Singanallur", 10),
        ("Singanallur", "Sulur", 15),

        ("Gandhipuram", "Town Hall", 5),
        ("Town Hall", "Ukkadam", 4),
        ("Ukkadam", "Podanur", 15),

        ("Gandhipuram", "RS Puram", 8),
        ("RS Puram", "Saibaba Colony", 6),
        ("Saibaba Colony", "Vadavalli", 12),

        ("Saravanampatti", "Kurumbapalayam", 8),
        ("Kurumbapalayam", "Peelamedu", 12)
    ]

    G.add_weighted_edges_from(edges)
    return G


GRAPH = build_coimbatore_graph()

def recommend_routes(origin, destination, top_k=3):
    try:
        paths = list(nx.all_simple_paths(GRAPH, origin, destination, cutoff=6))
    except:
        return []

    results = []
    for path in paths:
        total = sum(GRAPH[path[i]][path[i+1]]['weight'] for i in range(len(path)-1))
        results.append({
            "route": path,
            "eta_estimate_minutes": total
        })

    results.sort(key=lambda x: x["eta_estimate_minutes"])
    return results[:top_k]

"""A.8 - Tas binaire (Max-Heap) : reproduit la Figure 6.

Image : le tri aux urgences du CHU Sylvanus Olympio. Chaque patient reçoit un
score de gravité ; on ne range pas toute la salle, on sait seulement qui doit
passer en premier.
"""


def sift_up(T, i):
    while i > 0 and T[i] > T[(i - 1) // 2]:
        p = (i - 1) // 2
        print(f"   {T[i]} > parent {T[p]} : échange (indices {i} <-> {p})")
        T[i], T[p] = T[p], T[i]
        i = p


def sift_down(T, i, n, bavard=True):
    while 2 * i + 1 < n:
        g, d = 2 * i + 1, 2 * i + 2
        m = d if d < n and T[d] > T[g] else g   # le plus grand des deux enfants
        if T[i] >= T[m]:
            break
        if bavard:
            print(f"   {T[i]} < enfant {T[m]} : échange (indices {i} <-> {m})")
        T[i], T[m] = T[m], T[i]
        i = m


def inserer(T, x):
    T.append(x)
    sift_up(T, len(T) - 1)


def extraire_max(T):
    sommet = T[0]
    T[0] = T[-1]
    T.pop()
    sift_down(T, 0, len(T))
    return sommet


def heapify(T):                                 # algorithme de Floyd, O(n)
    for i in range(len(T) // 2 - 1, -1, -1):
        sift_down(T, i, len(T), bavard=False)


def heapsort(T):
    heapify(T)
    for fin in range(len(T) - 1, 0, -1):
        T[0], T[fin] = T[fin], T[0]             # le max part en fin de zone
        sift_down(T, 0, fin, bavard=False)


if __name__ == "__main__":
    tas = [50, 30, 40, 15, 10, 20]              # Figure 6
    print("Insertion de 45 :")
    inserer(tas, 45)
    print("  ", tas)
    tas = [50, 30, 40, 15, 10, 20]
    print("Extraction du maximum :")
    print(f"   patient appelé : {extraire_max(tas)} -> tas = {tas}")

    arrivees = [12, 70, 35, 90, 5, 60, 25]
    heapify(arrivees)
    print("Heapify des arrivées :", arrivees, "-> premier appelé :", arrivees[0])
    scores = [12, 70, 35, 90, 5, 60, 25]
    heapsort(scores)
    print("Heapsort :", scores)

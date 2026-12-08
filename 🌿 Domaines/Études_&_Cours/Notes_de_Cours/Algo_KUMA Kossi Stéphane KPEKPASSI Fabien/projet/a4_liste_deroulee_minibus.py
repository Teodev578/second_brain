"""A.4 - Liste déroulée : reproduit la Figure 3 puis provoque un découpage.

Image : transporter 12 personnes avec 12 zémidjans (12 « pointeurs »)
ou avec 3 minibus de 4 places (3 pointeurs). Dans un minibus, les passagers
sont assis côte à côte : c'est la ligne de cache.
"""

B = 4  # capacité d'un bloc


class Bloc:
    def __init__(self, valeurs=None):
        self.valeurs = list(valeurs or [])     # tableau contigu (nb = len)
        self.suivant = None


class ListeDeroulee:
    def __init__(self):
        self.tete = None

    def afficher(self):
        morceaux, b, k = [], self.tete, 1
        while b:
            cases = b.valeurs + ["_"] * (B - len(b.valeurs))
            morceaux.append(f"[Nœud {k} | nb={len(b.valeurs)} | {', '.join(map(str, cases))}]")
            b, k = b.suivant, k + 1
        print("   " + " -> ".join(morceaux) + " -> NIL")

    def inserer_trie(self, x):
        if self.tete is None:
            self.tete = Bloc([x])
            return
        b = self.tete                          # 1) trouver le bon bloc
        while b.suivant and b.suivant.valeurs[0] <= x:
            b = b.suivant
        b.valeurs.append(x)                    # 2) insertion locale : O(B)
        b.valeurs.sort()
        if len(b.valeurs) > B:                 # 3) bloc débordé : on coupe en deux
            moitie = len(b.valeurs) // 2
            nouveau = Bloc(b.valeurs[moitie:])
            b.valeurs = b.valeurs[:moitie]
            nouveau.suivant, b.suivant = b.suivant, nouveau
            print(f"   (bloc plein : découpage {b.valeurs} | {nouveau.valeurs})")


if __name__ == "__main__":
    L = ListeDeroulee()
    L.tete = Bloc([4, 8, 11])
    L.tete.suivant = Bloc([15, 20])
    L.tete.suivant.suivant = Bloc([23, 30, 34])
    print("Figure 3 :")
    L.afficher()
    for x in (9, 10):
        print(f"Insertion de {x} :")
        L.inserer_trie(x)
        L.afficher()

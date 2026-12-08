"""A.3 - Liste à sauts : reproduit la Figure 2 et trace la recherche.

Image : sur la RN1 Lomé -> Kara, le car express ne s'arrête que dans les
grandes villes ; l'omnibus s'arrête partout. Pour rejoindre un village, on
prend l'express jusqu'à la dernière grande ville avant lui, puis l'omnibus.
"""
import random


class Noeud:
    def __init__(self, valeur, niveau):
        self.valeur = valeur
        self.suivants = [None] * (niveau + 1)   # un pointeur par niveau


class ListeASauts:
    NIVEAU_MAX = 32

    def __init__(self):
        self.tete = Noeud(float("-inf"), self.NIVEAU_MAX)
        self.niveau = 0

    @staticmethod
    def niveau_aleatoire():
        n = 0
        while random.random() < 0.5 and n < ListeASauts.NIVEAU_MAX:
            n += 1                               # « pile » : on monte d'un étage
        return n

    def inserer(self, valeur, niveau=None):
        if niveau is None:
            niveau = self.niveau_aleatoire()
        a_relier = [self.tete] * (self.NIVEAU_MAX + 1)
        x = self.tete
        for i in range(self.niveau, -1, -1):     # même descente que la recherche
            while x.suivants[i] and x.suivants[i].valeur < valeur:
                x = x.suivants[i]
            a_relier[i] = x
        self.niveau = max(self.niveau, niveau)
        nouveau = Noeud(valeur, niveau)
        for i in range(niveau + 1):
            nouveau.suivants[i] = a_relier[i].suivants[i]
            a_relier[i].suivants[i] = nouveau

    def rechercher(self, valeur, bavard=True):
        x = self.tete
        for i in range(self.niveau, -1, -1):
            while x.suivants[i] and x.suivants[i].valeur <= valeur:
                x = x.suivants[i]
                if bavard:
                    print(f"   niveau {i} : on avance jusqu'à {x.valeur}")
            if x.valeur == valeur:
                return True
            if bavard and i > 0:
                suiv = x.suivants[i].valeur if x.suivants[i] else "NIL"
                print(f"   niveau {i} : le suivant ({suiv}) dépasse {valeur}, on descend")
        return False


if __name__ == "__main__":
    sl = ListeASauts()
    # niveaux imposés pour obtenir exactement la Figure 2
    for v, niv in [(3, 0), (7, 1), (12, 0), (19, 2), (21, 0), (25, 1)]:
        sl.inserer(v, niv)
    for cible in (19, 12, 20):
        print(f"Recherche de {cible} :")
        print(f"   -> {'trouvé' if sl.rechercher(cible) else 'absent'}\n")

    # Vérification de l'ordre de grandeur : ~log2(n) niveaux
    grande = ListeASauts()
    for v in random.sample(range(10_000_000), 1_000_000):
        grande.inserer(v)
    print(f"1 000 000 éléments -> {grande.niveau + 1} niveaux (log2(n) ≈ 20)")

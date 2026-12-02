"""A.7 - Pile avec minimum en O(1) et file simulée par deux piles.

Pile min : on empile des devis (en centaines de milliers de FCFA) pour un
chantier ; à tout moment on veut le devis le moins cher, sans tout relire.
File à deux piles : sacs de maïs au magasin. On les entasse (pile Entree) ;
pour livrer le plus ancien d'abord, on retourne le tas dans un second
emplacement (pile Sortie) seulement quand celui-ci est vide.
"""


class PileMin:
    def __init__(self):
        self.pile, self.mins = [], []

    def empiler(self, x):
        self.pile.append(x)
        self.mins.append(x if not self.mins else min(x, self.mins[-1]))

    def depiler(self):
        self.mins.pop()                        # les deux piles bougent ensemble
        return self.pile.pop()

    def minimum(self):
        return self.mins[-1]                   # O(1) : simple lecture du sommet


class FileDeuxPiles:
    def __init__(self):
        self.entree, self.sortie = [], []

    def enfiler(self, x):
        self.entree.append(x)                  # O(1)

    def defiler(self):
        if not self.sortie:                    # transfert seulement si Sortie vide
            while self.entree:
                self.sortie.append(self.entree.pop())
            print(f"   transfert -> Sortie = {self.sortie}")
        if not self.sortie:
            raise IndexError("file vide")
        return self.sortie.pop()


if __name__ == "__main__":
    print("Pile min :")
    p = PileMin()
    for x in (5, 3, 7, 2):
        p.empiler(x)
        print(f"   empiler {x} -> pile={p.pile} mins={p.mins} minimum={p.minimum()}")
    p.depiler()
    print(f"   depiler -> minimum = {p.minimum()}")

    print("File à deux piles :")
    f = FileDeuxPiles()
    for sac in ("A", "B", "C"):
        f.enfiler(sac)
    print(f"   Entree = {f.entree}")
    for _ in range(3):
        print(f"   livré : {f.defiler()}")

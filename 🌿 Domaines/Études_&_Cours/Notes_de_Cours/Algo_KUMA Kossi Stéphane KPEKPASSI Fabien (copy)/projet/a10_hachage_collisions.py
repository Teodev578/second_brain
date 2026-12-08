"""A.10 - Tables de hachage : reproduit la Figure 7 (chaînage et sondage linéaire).

Image : le vestiaire à casiers numérotés. Le numéro de ticket donne
directement le casier. Si deux tickets désignent le même casier (collision),
soit on accroche un sac de plus au même casier (chaînage), soit on prend le
casier libre suivant (sondage linéaire).
"""

m = 7
h = lambda k: k % m
VIDE, SUPPRIME = None, "<supprimé>"


def chainage(cles):
    T = [[] for _ in range(m)]
    for k in cles:
        T[h(k)].append(k)
    return T


class AdressageOuvert:
    def __init__(self):
        self.T = [VIDE] * m

    def inserer(self, cle):
        for i in range(m):
            pos = (h(cle) + i) % m
            if self.T[pos] in (VIDE, SUPPRIME):
                self.T[pos] = cle
                if i:
                    print(f"   {cle} : case {h(cle)} occupée, placé en case {pos}")
                return
        raise OverflowError("table pleine")

    def rechercher(self, cle):
        for i in range(m):
            pos = (h(cle) + i) % m
            if self.T[pos] is VIDE:
                return None                     # vraie case vide : on s'arrête
            if self.T[pos] == cle:
                return pos
        return None

    def supprimer(self, cle, avec_tombstone=True):
        pos = self.rechercher(cle)
        if pos is not None:
            self.T[pos] = SUPPRIME if avec_tombstone else VIDE


if __name__ == "__main__":
    cles = [14, 10, 17]
    print("Chaînage séparé :")
    for i, case in enumerate(chainage(cles)):
        print(f"   idx {i} : {' -> '.join(map(str, case)) or 'NIL'}")

    for tombstone in (False, True):
        print(f"\nSondage linéaire, suppression de 10 {'AVEC' if tombstone else 'SANS'} tombstone :")
        t = AdressageOuvert()
        for k in cles:
            t.inserer(k)
        t.supprimer(10, avec_tombstone=tombstone)
        print("  ", t.T)
        print("   recherche de 17 ->", "trouvé" if t.rechercher(17) is not None else "ABSENT (erreur !)")

"""A.1 - Cache LRU : les « contacts récents » d'une appli de mobile money.

Dans Flooz ou Mixx by Yas, l'écran d'envoi propose les derniers numéros utilisés.
On en garde 3 au maximum : quand on en ajoute un 4e, le plus ancien disparaît.
Structure : table de hachage (trouver le nœud en O(1))
          + liste doublement chaînée (le déplacer / le retirer en O(1)).
"""


class Noeud:
    def __init__(self, numero, nom):
        self.numero, self.nom = numero, nom
        self.precedent = self.suivant = None


class ContactsRecents:
    def __init__(self, capacite):
        self.capacite = capacite
        self.index = {}                       # numero -> Noeud
        self.tete = Noeud(None, None)         # sentinelle : côté « plus récent »
        self.queue = Noeud(None, None)        # sentinelle : côté « plus ancien »
        self.tete.suivant, self.queue.precedent = self.queue, self.tete

    def _detacher(self, n):                   # O(1) grâce au double lien
        n.precedent.suivant = n.suivant
        n.suivant.precedent = n.precedent

    def _mettre_en_tete(self, n):             # O(1)
        n.suivant, n.precedent = self.tete.suivant, self.tete
        self.tete.suivant.precedent = n
        self.tete.suivant = n

    def utiliser(self, numero, nom):
        if numero in self.index:              # déjà connu : on le remonte
            n = self.index[numero]
            self._detacher(n)
        else:
            if len(self.index) == self.capacite:
                ancien = self.queue.precedent  # le moins récemment utilisé
                self._detacher(ancien)
                del self.index[ancien.numero]
                print(f"   (liste pleine : {ancien.nom} est retiré)")
            n = Noeud(numero, nom)
            self.index[numero] = n
        self._mettre_en_tete(n)

    def afficher(self):
        noms, n = [], self.tete.suivant
        while n is not self.queue:
            noms.append(n.nom)
            n = n.suivant
        return " -> ".join(noms)


if __name__ == "__main__":
    c = ContactsRecents(capacite=3)
    for numero, nom in [("90112233", "Kodjo"), ("99445566", "Afi"),
                        ("70778899", "Yawa"), ("90112233", "Kodjo"),
                        ("91002244", "Komi")]:
        c.utiliser(numero, nom)
        print(f"Envoi à {nom:5} -> récents : {c.afficher()}")

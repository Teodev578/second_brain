"""A.5 - Buffer circulaire : reproduit la Figure 4.

Image : la salle d'attente d'un guichet (CNSS, banque...) n'a que 5 chaises
numérotées 0 à 4. Quand la chaise 4 est prise, le client suivant s'assoit sur
la chaise 0 si elle est libre. Personne ne change de chaise quand un client
est servi : seul l'indice « prochain servi » avance.
"""


class BufferCirculaire:
    def __init__(self, N):
        self.N, self.tab = N, [None] * N
        self.tete = self.queue = self.taille = 0

    def enfiler(self, x):
        if self.taille == self.N:
            raise OverflowError("salle pleine : client refusé")
        self.tab[self.queue] = x
        self.queue = (self.queue + 1) % self.N
        self.taille += 1

    def defiler(self):
        if self.taille == 0:
            raise IndexError("personne à servir")
        x, self.tab[self.tete] = self.tab[self.tete], None
        self.tete = (self.tete + 1) % self.N
        self.taille -= 1
        return x

    def __str__(self):
        cases = [f"{i}:{v or '_'}" for i, v in enumerate(self.tab)]
        return f"[{'  '.join(cases)}]  tete={self.tete} queue={self.queue} taille={self.taille}"


if __name__ == "__main__":
    salle = BufferCirculaire(5)
    for client in ("X", "Y", "Z"):
        salle.enfiler(client)
    for _ in range(3):
        print(f"Servi : {salle.defiler()}")
    for client in ("B", "C", "D"):             # D se retrouve sur la chaise 0
        salle.enfiler(client)
    print("État de la Figure 4 :", salle)
    print("Servi :", salle.defiler(), "->", salle)
    try:
        for client in ("E", "F", "G", "H"):
            salle.enfiler(client)
            print(f"Arrivée {client} ->", salle)
    except OverflowError as e:
        print("Erreur :", e)

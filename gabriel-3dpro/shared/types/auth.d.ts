// Ce qui est stocké dans la session de l'admin (cookie chiffré)
declare module '#auth-utils' {
  interface User {
    id: number
    name: string
    email: string
    role: 'gestion' | 'technique'
  }
}

export {}

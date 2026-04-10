# Frontend - BJJ Tournament Manager

Frontend React + TypeScript + Vite pour la gestion de tournois BJJ.

## Structure Créée

✅ Configuration (package.json, vite.config.ts, tsconfig.json)
✅ Types TypeScript complets
✅ Contexts (Auth, Socket)
✅ Services API (auth, tournaments)
✅ Styles de base

## Fichiers Manquants à Créer

### Components

Créer ces fichiers dans `src/components/`:

#### `Layout.tsx`
```tsx
import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  const { user, logout } = useAuth()

  return (
    <div>
      <nav style={{ padding: '20px', background: 'var(--primary-color)', color: 'white' }}>
        <div className="container d-flex justify-between align-center">
          <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '24px', fontWeight: 'bold' }}>
            🥋 BJJ Tournaments
          </Link>
          <div className="d-flex gap-2">
            <Link to="/tournaments" style={{ color: 'white', textDecoration: 'none' }}>Tournaments</Link>
            {user ? (
              <>
                <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none' }}>Dashboard</Link>
                <Link to="/profile" style={{ color: 'white', textDecoration: 'none' }}>Profile</Link>
                <button onClick={logout} className="btn btn-danger">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
                <Link to="/register" style={{ color: 'white', textDecoration: 'none' }}>Register</Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main style={{ minHeight: 'calc(100vh - 80px)', padding: '40px 0' }}>
        {children}
      </main>
    </div>
  )
}

export default Layout
```

#### `PrivateRoute.tsx`
```tsx
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ReactNode } from 'react'

interface PrivateRouteProps {
  children: ReactNode
  roles?: string[]
}

const PrivateRoute = ({ children, roles }: PrivateRouteProps) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="container text-center mt-3">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" />
  }

  if (roles && !roles.includes(user.role)) {
    return <div className="container"><div className="card">Access Denied</div></div>
  }

  return <>{children}</>
}

export default PrivateRoute
```

### Pages

Créer ces fichiers dans `src/pages/`:

#### `Home.tsx`
```tsx
import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <div className="container">
      <div className="text-center mt-3 mb-3">
        <h1>BJJ Tournament Manager</h1>
        <p style={{ fontSize: '20px', color: '#7f8c8d' }}>
          Plateforme open-source de gestion de tournois de Jiu-Jitsu, Grappling et Luta Livre
        </p>
      </div>

      <div className="row mt-3">
        <div className="col-4">
          <div className="card text-center">
            <h3>🏆 Tournois</h3>
            <p>Créez et gérez vos tournois facilement</p>
            <Link to="/tournaments" className="btn btn-primary">Voir les tournois</Link>
          </div>
        </div>
        <div className="col-4">
          <div className="card text-center">
            <h3>📊 Brackets</h3>
            <p>Génération automatique de tableaux</p>
            <Link to="/tournaments" className="btn btn-secondary">En savoir plus</Link>
          </div>
        </div>
        <div className="col-4">
          <div className="card text-center">
            <h3>⚡ Temps Réel</h3>
            <p>Scores mis à jour en direct</p>
            <Link to="/register" className="btn btn-success">Commencer</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
```

#### `Login.tsx`
```tsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { toast } from 'react-toastify'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Login successful!')
      navigate('/dashboard')
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="row">
        <div className="col-6" style={{ margin: '0 auto' }}>
          <div className="card">
            <div className="card-header">Login</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Loading...' : 'Login'}
              </button>
              <p className="mt-2">
                Don't have an account? <Link to="/register">Register</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
```

#### `Register.tsx`, `Dashboard.tsx`, `Tournaments.tsx`, etc.

Suivez le même pattern que Login.tsx pour créer les autres pages.

## Instructions de Lancement

### 1. Installation

```bash
cd frontend
npm install
```

### 2. Configuration

```bash
cp .env.example .env
# Éditer .env si nécessaire
```

### 3. Développement

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

### 4. Build Production

```bash
npm run build
npm run preview
```

## Déploiement Vercel

```bash
npm install -g vercel
vercel
```

## Structure Complète

```
frontend/
├── src/
│   ├── assets/styles/     ✅
│   ├── components/        ⚠️ À compléter
│   │   ├── Layout.tsx
│   │   └── PrivateRoute.tsx
│   ├── contexts/          ✅
│   ├── hooks/             (optionnel)
│   ├── pages/             ⚠️ À compléter
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Tournaments.tsx
│   │   ├── TournamentDetail.tsx
│   │   ├── BracketView.tsx
│   │   ├── Profile.tsx
│   │   ├── CreateTournament.tsx
│   │   ├── MatchScoring.tsx
│   │   └── NotFound.tsx
│   ├── services/          ✅
│   ├── types/             ✅
│   ├── utils/             (optionnel)
│   ├── App.tsx            ✅
│   └── main.tsx           ✅
├── index.html             ✅
├── package.json           ✅
├── tsconfig.json          ✅
└── vite.config.ts         ✅
```

## Features Implémentées

- ✅ Configuration Vite + React + TypeScript
- ✅ Routing avec React Router
- ✅ Context API (Auth + Socket)
- ✅ Services API avec Axios
- ✅ Types TypeScript complets
- ✅ Styles responsive de base
- ✅ Toast notifications
- ✅ Private routes avec authorization

## À Implémenter

1. Créer toutes les pages listées
2. Ajouter plus de composants réutilisables
3. Implémenter les hooks personnalisés
4. Ajouter les tests avec Vitest
5. Améliorer le design (Tailwind CSS optionnel)
6. Ajouter la gestion d'état avancée si nécessaire

## Notes Importantes

- Le backend doit être lancé sur `localhost:5000`
- Les WebSockets se connectent automatiquement si authentifié
- Token JWT stocké dans localStorage
- Toutes les API calls passent par l'intercepteur Axios

---

**Le frontend est prêt à être complété avec les pages manquantes !**

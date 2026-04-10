import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Trophy, GitBranch, Zap, Users, User, Calendar, Target, BarChart3 } from 'lucide-react'
import { PageTransition, FadeIn, SlideIn } from '@/components/PageTransition'

const Home = () => {
  return (
    <PageTransition>
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="py-20 px-4 border-b">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center space-y-6">
              <FadeIn delay={0.1}>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-muted rounded-full border text-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-foreground opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-foreground"></span>
                  </span>
                  <span className="font-medium">Open Source • Gratuit • Moderne</span>
                </div>
              </FadeIn>

              <SlideIn delay={0.2}>
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
                  BJJ Tournament Manager
                </h1>
              </SlideIn>

              <SlideIn delay={0.3}>
                <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                  Plateforme open-source de gestion de tournois de <span className="font-semibold text-foreground">Jiu-Jitsu Brésilien</span>, Grappling et Luta Livre
                </p>
              </SlideIn>

              <FadeIn delay={0.4}>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                  <Link to="/tournaments">
                    <Button size="lg" className="text-lg px-8 py-6">
                      <Trophy className="mr-2 h-5 w-5" />
                      Voir les tournois
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                      Commencer gratuitement
                    </Button>
                  </Link>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="grid md:grid-cols-3 gap-6">
              <SlideIn delay={0.1}>
                <Card className="group hover:shadow-lg transition-shadow">
                  <CardHeader className="text-center">
                    <div className="mx-auto w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-4">
                      <Trophy className="h-8 w-8 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-2xl">Tournois</CardTitle>
                    <CardDescription className="text-base">
                      Créez et gérez vos tournois facilement avec notre système complet
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Link to="/tournaments">
                      <Button variant="outline" className="w-full">
                        Voir les tournois
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </SlideIn>

              <SlideIn delay={0.2}>
                <Card className="group hover:shadow-lg transition-shadow">
                  <CardHeader className="text-center">
                    <div className="mx-auto w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-4">
                      <GitBranch className="h-8 w-8 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-2xl">Brackets</CardTitle>
                    <CardDescription className="text-base">
                      Génération automatique de tableaux simple et double élimination
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Link to="/tournaments">
                      <Button variant="outline" className="w-full">
                        En savoir plus
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </SlideIn>

              <SlideIn delay={0.3}>
                <Card className="group hover:shadow-lg transition-shadow">
                  <CardHeader className="text-center">
                    <div className="mx-auto w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-4">
                      <Zap className="h-8 w-8 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-2xl">Temps Réel</CardTitle>
                    <CardDescription className="text-base">
                      Scores et résultats mis à jour en direct avec Socket.IO
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Link to="/register">
                      <Button className="w-full">
                        Commencer
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </SlideIn>
            </div>
          </div>
        </section>

      {/* Features List */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="container mx-auto max-w-6xl">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-3xl md:text-4xl mb-2">Fonctionnalités Complètes</CardTitle>
              <CardDescription className="text-lg">
                Tout ce dont vous avez besoin pour gérer vos tournois de BJJ
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  {[
                    { icon: Users, text: 'Gestion complète des utilisateurs' },
                    { icon: User, text: 'Profils athlètes détaillés' },
                    { icon: Calendar, text: 'Création de tournois multi-catégories' },
                    { icon: Target, text: "Système d'inscription en ligne" },
                  ].map((feature, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted transition-colors">
                      <div className="mt-1">
                        <feature.icon className="h-5 w-5" />
                      </div>
                      <span className="text-base">{feature.text}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-4">
                  {[
                    { icon: GitBranch, text: 'Génération automatique de brackets' },
                    { icon: Zap, text: 'Scoring en temps réel' },
                    { icon: BarChart3, text: 'Calcul automatique des points IBJJF' },
                    { icon: Trophy, text: 'Résultats et classements' },
                  ].map((feature, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted transition-colors">
                      <div className="mt-1">
                        <feature.icon className="h-5 w-5" />
                      </div>
                      <span className="text-base">{feature.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 border-t">
        <div className="container mx-auto max-w-4xl text-center space-y-6">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Prêt à organiser votre tournoi ?
          </h2>
          <p className="text-xl text-muted-foreground">
            Rejoignez la communauté BJJ et commencez à gérer vos tournois dès aujourd'hui
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link to="/register">
              <Button size="lg" className="text-lg px-8 py-6">
                Créer un compte
              </Button>
            </Link>
            <Link to="/tournaments">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                Explorer les tournois
              </Button>
            </Link>
          </div>
        </div>
      </section>
      </div>
    </PageTransition>
  )
}

export default Home

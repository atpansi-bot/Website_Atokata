/* eslint-disable */
// @ts-nocheck
// Auto-generated route tree — required for Vercel / production builds.

import { Route as rootRouteImport } from "./routes/__root"
import { Route as ActivityRouteImport } from "./routes/activity"
import { Route as ApiContactRouteImport } from "./routes/api/contact"
import { Route as ApiHealthRouteImport } from "./routes/api/health"
import { Route as BotforgeRouteImport } from "./routes/botforge"
import { Route as GamesParamslugRouteImport } from "./routes/games.$slug"
import { Route as GamesCategoriesRouteImport } from "./routes/games.categories"
import { Route as GamesIndexRouteImport } from "./routes/games.index"
import { Route as GamesPreferencesRouteImport } from "./routes/games.preferences"
import { Route as GamesRankingsRouteImport } from "./routes/games.rankings"
import { Route as GamesRouteImport } from "./routes/games"
import { Route as HelpParamslugRouteImport } from "./routes/help.$slug"
import { Route as HelpContactRouteImport } from "./routes/help.contact"
import { Route as HelpFaqRouteImport } from "./routes/help.faq"
import { Route as HelpIndexRouteImport } from "./routes/help.index"
import { Route as HelpProjectsRouteImport } from "./routes/help.projects"
import { Route as HelpSearchRouteImport } from "./routes/help.search"
import { Route as HelpStatusRouteImport } from "./routes/help.status"
import { Route as HelpTroubleshootingRouteImport } from "./routes/help.troubleshooting"
import { Route as HelpRouteImport } from "./routes/help"
import { Route as HobbiesRouteImport } from "./routes/hobbies"
import { Route as IndexRouteImport } from "./routes/index"
import { Route as PrivacyRouteImport } from "./routes/privacy"
import { Route as ProfileRouteImport } from "./routes/profile"
import { Route as ProjectsParamslugRouteImport } from "./routes/projects.$slug"
import { Route as ProjectsIndexRouteImport } from "./routes/projects.index"
import { Route as ProjectsRouteImport } from "./routes/projects"
import { Route as RobotsDotTxtRouteImport } from "./routes/robots[.]txt"
import { Route as SearchRouteImport } from "./routes/search"
import { Route as SitemapDotXmlRouteImport } from "./routes/sitemap[.]xml"
import { Route as SocialParamplatformRouteImport } from "./routes/social.$platform"
import { Route as SocialIndexRouteImport } from "./routes/social.index"
import { Route as SocialRouteImport } from "./routes/social"
import { Route as TermsRouteImport } from "./routes/terms"
import { Route as WalkthruismAboutRouteImport } from "./routes/walkthruism.about"
import { Route as WalkthruismGamesParamslugRouteImport } from "./routes/walkthruism.games.$slug"
import { Route as WalkthruismGamesIndexRouteImport } from "./routes/walkthruism.games.index"
import { Route as WalkthruismGamesRouteImport } from "./routes/walkthruism.games"
import { Route as WalkthruismGenresParamslugRouteImport } from "./routes/walkthruism.genres.$slug"
import { Route as WalkthruismGenresIndexRouteImport } from "./routes/walkthruism.genres.index"
import { Route as WalkthruismGenresRouteImport } from "./routes/walkthruism.genres"
import { Route as WalkthruismGuidesParamslugRouteImport } from "./routes/walkthruism.guides.$slug"
import { Route as WalkthruismGuidesIndexRouteImport } from "./routes/walkthruism.guides.index"
import { Route as WalkthruismGuidesRouteImport } from "./routes/walkthruism.guides"
import { Route as WalkthruismIndexRouteImport } from "./routes/walkthruism.index"
import { Route as WalkthruismPlatformsParamslugRouteImport } from "./routes/walkthruism.platforms.$slug"
import { Route as WalkthruismPlatformsIndexRouteImport } from "./routes/walkthruism.platforms.index"
import { Route as WalkthruismPlatformsRouteImport } from "./routes/walkthruism.platforms"
import { Route as WalkthruismSearchRouteImport } from "./routes/walkthruism.search"
import { Route as WalkthruismTaxonomyRouteImport } from "./routes/walkthruism.taxonomy"
import { Route as WalkthruismRouteImport } from "./routes/walkthruism"

const ActivityRoute = ActivityRouteImport.update({
  id: '/activity',
  path: '/activity',
  getParentRoute: () => rootRouteImport,
} as any)

const ApiContactRoute = ApiContactRouteImport.update({
  id: '/api/contact',
  path: '/contact',
  getParentRoute: () => rootRouteImport,
} as any)

const ApiHealthRoute = ApiHealthRouteImport.update({
  id: '/api/health',
  path: '/health',
  getParentRoute: () => rootRouteImport,
} as any)

const BotforgeRoute = BotforgeRouteImport.update({
  id: '/botforge',
  path: '/botforge',
  getParentRoute: () => rootRouteImport,
} as any)

const GamesParamslugRoute = GamesParamslugRouteImport.update({
  id: '/games/$slug',
  path: '/$slug',
  getParentRoute: () => GamesIndexRoute,
} as any)

const GamesCategoriesRoute = GamesCategoriesRouteImport.update({
  id: '/games/categories',
  path: '/categories',
  getParentRoute: () => GamesIndexRoute,
} as any)

const GamesIndexRoute = GamesIndexRouteImport.update({
  id: '/games',
  path: '/games',
  getParentRoute: () => rootRouteImport,
} as any)

const GamesPreferencesRoute = GamesPreferencesRouteImport.update({
  id: '/games/preferences',
  path: '/preferences',
  getParentRoute: () => GamesIndexRoute,
} as any)

const GamesRankingsRoute = GamesRankingsRouteImport.update({
  id: '/games/rankings',
  path: '/rankings',
  getParentRoute: () => GamesIndexRoute,
} as any)

const GamesRoute = GamesRouteImport.update({
  id: '/games',
  path: '/games',
  getParentRoute: () => rootRouteImport,
} as any)

const HelpParamslugRoute = HelpParamslugRouteImport.update({
  id: '/help/$slug',
  path: '/$slug',
  getParentRoute: () => HelpIndexRoute,
} as any)

const HelpContactRoute = HelpContactRouteImport.update({
  id: '/help/contact',
  path: '/contact',
  getParentRoute: () => HelpIndexRoute,
} as any)

const HelpFaqRoute = HelpFaqRouteImport.update({
  id: '/help/faq',
  path: '/faq',
  getParentRoute: () => HelpIndexRoute,
} as any)

const HelpIndexRoute = HelpIndexRouteImport.update({
  id: '/help',
  path: '/help',
  getParentRoute: () => rootRouteImport,
} as any)

const HelpProjectsRoute = HelpProjectsRouteImport.update({
  id: '/help/projects',
  path: '/projects',
  getParentRoute: () => HelpIndexRoute,
} as any)

const HelpSearchRoute = HelpSearchRouteImport.update({
  id: '/help/search',
  path: '/search',
  getParentRoute: () => HelpIndexRoute,
} as any)

const HelpStatusRoute = HelpStatusRouteImport.update({
  id: '/help/status',
  path: '/status',
  getParentRoute: () => HelpIndexRoute,
} as any)

const HelpTroubleshootingRoute = HelpTroubleshootingRouteImport.update({
  id: '/help/troubleshooting',
  path: '/troubleshooting',
  getParentRoute: () => HelpIndexRoute,
} as any)

const HelpRoute = HelpRouteImport.update({
  id: '/help',
  path: '/help',
  getParentRoute: () => rootRouteImport,
} as any)

const HobbiesRoute = HobbiesRouteImport.update({
  id: '/hobbies',
  path: '/hobbies',
  getParentRoute: () => rootRouteImport,
} as any)

const IndexRoute = IndexRouteImport.update({
  id: '/',
  path: '/',
  getParentRoute: () => rootRouteImport,
} as any)

const PrivacyRoute = PrivacyRouteImport.update({
  id: '/privacy',
  path: '/privacy',
  getParentRoute: () => rootRouteImport,
} as any)

const ProfileRoute = ProfileRouteImport.update({
  id: '/profile',
  path: '/profile',
  getParentRoute: () => rootRouteImport,
} as any)

const ProjectsParamslugRoute = ProjectsParamslugRouteImport.update({
  id: '/projects/$slug',
  path: '/$slug',
  getParentRoute: () => ProjectsIndexRoute,
} as any)

const ProjectsIndexRoute = ProjectsIndexRouteImport.update({
  id: '/projects',
  path: '/projects',
  getParentRoute: () => rootRouteImport,
} as any)

const ProjectsRoute = ProjectsRouteImport.update({
  id: '/projects',
  path: '/projects',
  getParentRoute: () => rootRouteImport,
} as any)

const RobotsDotTxtRoute = RobotsDotTxtRouteImport.update({
  id: '/robots/txt',
  path: '/txt',
  getParentRoute: () => rootRouteImport,
} as any)

const SearchRoute = SearchRouteImport.update({
  id: '/search',
  path: '/search',
  getParentRoute: () => rootRouteImport,
} as any)

const SitemapDotXmlRoute = SitemapDotXmlRouteImport.update({
  id: '/sitemap/xml',
  path: '/xml',
  getParentRoute: () => rootRouteImport,
} as any)

const SocialParamplatformRoute = SocialParamplatformRouteImport.update({
  id: '/social/$platform',
  path: '/$platform',
  getParentRoute: () => SocialIndexRoute,
} as any)

const SocialIndexRoute = SocialIndexRouteImport.update({
  id: '/social',
  path: '/social',
  getParentRoute: () => rootRouteImport,
} as any)

const SocialRoute = SocialRouteImport.update({
  id: '/social',
  path: '/social',
  getParentRoute: () => rootRouteImport,
} as any)

const TermsRoute = TermsRouteImport.update({
  id: '/terms',
  path: '/terms',
  getParentRoute: () => rootRouteImport,
} as any)

const WalkthruismAboutRoute = WalkthruismAboutRouteImport.update({
  id: '/walkthruism/about',
  path: '/about',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismGamesParamslugRoute = WalkthruismGamesParamslugRouteImport.update({
  id: '/walkthruism/games/$slug',
  path: '/$slug',
  getParentRoute: () => WalkthruismGamesIndexRoute,
} as any)

const WalkthruismGamesIndexRoute = WalkthruismGamesIndexRouteImport.update({
  id: '/walkthruism/games',
  path: '/games',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismGamesRoute = WalkthruismGamesRouteImport.update({
  id: '/walkthruism/games',
  path: '/games',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismGenresParamslugRoute = WalkthruismGenresParamslugRouteImport.update({
  id: '/walkthruism/genres/$slug',
  path: '/$slug',
  getParentRoute: () => WalkthruismGenresIndexRoute,
} as any)

const WalkthruismGenresIndexRoute = WalkthruismGenresIndexRouteImport.update({
  id: '/walkthruism/genres',
  path: '/genres',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismGenresRoute = WalkthruismGenresRouteImport.update({
  id: '/walkthruism/genres',
  path: '/genres',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismGuidesParamslugRoute = WalkthruismGuidesParamslugRouteImport.update({
  id: '/walkthruism/guides/$slug',
  path: '/$slug',
  getParentRoute: () => WalkthruismGuidesIndexRoute,
} as any)

const WalkthruismGuidesIndexRoute = WalkthruismGuidesIndexRouteImport.update({
  id: '/walkthruism/guides',
  path: '/guides',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismGuidesRoute = WalkthruismGuidesRouteImport.update({
  id: '/walkthruism/guides',
  path: '/guides',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismIndexRoute = WalkthruismIndexRouteImport.update({
  id: '/walkthruism',
  path: '/walkthruism',
  getParentRoute: () => rootRouteImport,
} as any)

const WalkthruismPlatformsParamslugRoute = WalkthruismPlatformsParamslugRouteImport.update({
  id: '/walkthruism/platforms/$slug',
  path: '/$slug',
  getParentRoute: () => WalkthruismPlatformsIndexRoute,
} as any)

const WalkthruismPlatformsIndexRoute = WalkthruismPlatformsIndexRouteImport.update({
  id: '/walkthruism/platforms',
  path: '/platforms',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismPlatformsRoute = WalkthruismPlatformsRouteImport.update({
  id: '/walkthruism/platforms',
  path: '/platforms',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismSearchRoute = WalkthruismSearchRouteImport.update({
  id: '/walkthruism/search',
  path: '/search',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismTaxonomyRoute = WalkthruismTaxonomyRouteImport.update({
  id: '/walkthruism/taxonomy',
  path: '/taxonomy',
  getParentRoute: () => WalkthruismIndexRoute,
} as any)

const WalkthruismRoute = WalkthruismRouteImport.update({
  id: '/walkthruism',
  path: '/walkthruism',
  getParentRoute: () => rootRouteImport,
} as any)

const GamesIndexRouteChildren = {
  GamesParamslugRoute: GamesParamslugRoute,
  GamesCategoriesRoute: GamesCategoriesRoute,
  GamesPreferencesRoute: GamesPreferencesRoute,
  GamesRankingsRoute: GamesRankingsRoute,
}
const GamesIndexRouteWithChildren = GamesIndexRoute._addFileChildren(GamesIndexRouteChildren as any)

const HelpIndexRouteChildren = {
  HelpParamslugRoute: HelpParamslugRoute,
  HelpContactRoute: HelpContactRoute,
  HelpFaqRoute: HelpFaqRoute,
  HelpProjectsRoute: HelpProjectsRoute,
  HelpSearchRoute: HelpSearchRoute,
  HelpStatusRoute: HelpStatusRoute,
  HelpTroubleshootingRoute: HelpTroubleshootingRoute,
}
const HelpIndexRouteWithChildren = HelpIndexRoute._addFileChildren(HelpIndexRouteChildren as any)

const ProjectsIndexRouteChildren = {
  ProjectsParamslugRoute: ProjectsParamslugRoute,
}
const ProjectsIndexRouteWithChildren = ProjectsIndexRoute._addFileChildren(ProjectsIndexRouteChildren as any)

const SocialIndexRouteChildren = {
  SocialParamplatformRoute: SocialParamplatformRoute,
}
const SocialIndexRouteWithChildren = SocialIndexRoute._addFileChildren(SocialIndexRouteChildren as any)

const WalkthruismGamesIndexRouteChildren = {
  WalkthruismGamesParamslugRoute: WalkthruismGamesParamslugRoute,
}
const WalkthruismGamesIndexRouteWithChildren = WalkthruismGamesIndexRoute._addFileChildren(WalkthruismGamesIndexRouteChildren as any)

const WalkthruismGenresIndexRouteChildren = {
  WalkthruismGenresParamslugRoute: WalkthruismGenresParamslugRoute,
}
const WalkthruismGenresIndexRouteWithChildren = WalkthruismGenresIndexRoute._addFileChildren(WalkthruismGenresIndexRouteChildren as any)

const WalkthruismGuidesIndexRouteChildren = {
  WalkthruismGuidesParamslugRoute: WalkthruismGuidesParamslugRoute,
}
const WalkthruismGuidesIndexRouteWithChildren = WalkthruismGuidesIndexRoute._addFileChildren(WalkthruismGuidesIndexRouteChildren as any)

const WalkthruismPlatformsIndexRouteChildren = {
  WalkthruismPlatformsParamslugRoute: WalkthruismPlatformsParamslugRoute,
}
const WalkthruismPlatformsIndexRouteWithChildren = WalkthruismPlatformsIndexRoute._addFileChildren(WalkthruismPlatformsIndexRouteChildren as any)

const WalkthruismIndexRouteChildren = {
  WalkthruismAboutRoute: WalkthruismAboutRoute,
  WalkthruismGamesIndexRoute: WalkthruismGamesIndexRouteWithChildren,
  WalkthruismGamesRoute: WalkthruismGamesRoute,
  WalkthruismGenresIndexRoute: WalkthruismGenresIndexRouteWithChildren,
  WalkthruismGenresRoute: WalkthruismGenresRoute,
  WalkthruismGuidesIndexRoute: WalkthruismGuidesIndexRouteWithChildren,
  WalkthruismGuidesRoute: WalkthruismGuidesRoute,
  WalkthruismPlatformsIndexRoute: WalkthruismPlatformsIndexRouteWithChildren,
  WalkthruismPlatformsRoute: WalkthruismPlatformsRoute,
  WalkthruismSearchRoute: WalkthruismSearchRoute,
  WalkthruismTaxonomyRoute: WalkthruismTaxonomyRoute,
}
const WalkthruismIndexRouteWithChildren = WalkthruismIndexRoute._addFileChildren(WalkthruismIndexRouteChildren as any)

const rootRouteChildren = {
  ActivityRoute: ActivityRoute,
  ApiContactRoute: ApiContactRoute,
  ApiHealthRoute: ApiHealthRoute,
  BotforgeRoute: BotforgeRoute,
  GamesIndexRoute: GamesIndexRouteWithChildren,
  GamesRoute: GamesRoute,
  HelpIndexRoute: HelpIndexRouteWithChildren,
  HelpRoute: HelpRoute,
  HobbiesRoute: HobbiesRoute,
  IndexRoute: IndexRoute,
  PrivacyRoute: PrivacyRoute,
  ProfileRoute: ProfileRoute,
  ProjectsIndexRoute: ProjectsIndexRouteWithChildren,
  ProjectsRoute: ProjectsRoute,
  RobotsDotTxtRoute: RobotsDotTxtRoute,
  SearchRoute: SearchRoute,
  SitemapDotXmlRoute: SitemapDotXmlRoute,
  SocialIndexRoute: SocialIndexRouteWithChildren,
  SocialRoute: SocialRoute,
  TermsRoute: TermsRoute,
  WalkthruismIndexRoute: WalkthruismIndexRouteWithChildren,
  WalkthruismRoute: WalkthruismRoute,
}

export const routeTree = rootRouteImport
  ._addFileChildren(rootRouteChildren as any)
  ._addFileTypes()

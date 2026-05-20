import middleware from "next-auth/middleware";

export default middleware;

export const config = {
  matcher: ["/", "/fixture", "/predecir", "/predecir/:path*", "/ligas", "/ligas/:path*", "/admin/:path*"],
};

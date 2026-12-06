import { Link } from "react-router-dom";

const NotFound = () => (
  <main className="flex min-h-screen items-center justify-center bg-muted px-4 text-center">
    <div>
      <h1 className="mb-4 text-4xl font-bold">404</h1>
      <p className="mb-4 text-xl text-muted-foreground">الصفحة غير موجودة</p>
      <Link to="/" className="text-primary underline hover:text-primary/90">
        العودة إلى المحاسبة اليومية
      </Link>
    </div>
  </main>
);

export default NotFound;

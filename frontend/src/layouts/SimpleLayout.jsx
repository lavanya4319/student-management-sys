import Header from "../components/Header";

function SimpleLayout({ children }) {
  return (
    <div className="simple-shell">
      <Header />
      <div className="simple-content" style={{ padding: 20 }}>
        {children}
      </div>
    </div>
  );
}

export default SimpleLayout;

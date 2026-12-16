import LegalShell from "@/components/LegalShell";

export const metadata = { title: "Política de devoluciones" };

export default function DevolucionesPage() {
  return (
    <LegalShell title="Política de devoluciones">
      <section>
        <h2>Devoluciones</h2>
        <p>Si recibes un producto defectuoso o distinto al pedido, escríbenos por WhatsApp dentro de las 48 horas siguientes a la entrega con tu número de pedido y una foto del producto. Coordinaremos el cambio o la devolución del importe.</p>
      </section>
      <section>
        <h2>Cambios</h2>
        <p>Los cambios por talla o color están sujetos a disponibilidad y a que el producto no haya sido usado. Los costos de recogida se coordinan por WhatsApp caso por caso.</p>
      </section>
      <section>
        <h2>Productos no elegibles</h2>
        <p>Por higiene y seguridad, algunos productos (p. ej., cosméticos abiertos) pueden no ser elegibles para devolución salvo defecto de fabricación.</p>
      </section>
    </LegalShell>
  );
}

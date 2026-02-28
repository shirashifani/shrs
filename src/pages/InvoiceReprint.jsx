
export default function InvoiceReprint() {
const [invoiceNo, setInvoiceNo] = useState("");
const [invoice, setInvoice] = useState(null);

const searchInvoice = async () => {
  const res = await axios.get(
    `http://localhost:5000/api/invoices/${invoiceNo}`
  );
  setInvoice(res.data);
};
}
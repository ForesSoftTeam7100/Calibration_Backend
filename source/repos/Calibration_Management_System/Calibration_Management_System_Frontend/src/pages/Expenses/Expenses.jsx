
import { useMemo, useState } from "react";
import {
    Plus,
    Search,
    X,
    Save,
    Pencil,
    Trash2,
    Receipt,
    IndianRupee
} from "lucide-react";

import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";

const initialExpenses = [
    {
        id: 1,
        plantCode: "7100",
        expenseDate: "2026-01-15",
        instrumentCode: "SG/TR/02",
        description: "Slip Gauge Set",
        category: "Calibration Charges",
        vendor: "ABC Calibration Lab",
        billNumber: "INV-2026-001",
        amount: "2500",
        paymentMode: "Bank Transfer",
        paymentStatus: "Paid",
        remarks: "Annual calibration charges"
    },
    {
        id: 2,
        plantCode: "7100",
        expenseDate: "2026-02-10",
        instrumentCode: "VMC/01",
        description: "Vernier Caliper",
        category: "Calibration Charges",
        vendor: "Precision Calibration Services",
        billNumber: "INV-2026-002",
        amount: "1200",
        paymentMode: "UPI",
        paymentStatus: "Pending",
        remarks: "Calibration bill pending"
    },
    {
        id: 3,
        plantCode: "7200",
        expenseDate: "2026-02-18",
        instrumentCode: "TH/10",
        description: "Temperature Indicator",
        category: "Repair & Maintenance",
        vendor: "Internal QA Lab",
        billNumber: "INV-2026-003",
        amount: "800",
        paymentMode: "Cash",
        paymentStatus: "Paid",
        remarks: "Instrument adjustment"
    }
];

const initialForm = {
    expenseDate: "",
    instrumentCode: "",
    description: "",
    category: "Calibration Charges",
    vendor: "",
    billNumber: "",
    amount: "",
    paymentMode: "Bank Transfer",
    paymentStatus: "Pending",
    remarks: ""
};

const Expenses = () => {
    const [plantCode, setPlantCode] = useState("");
    const [expenses, setExpenses] = useState(initialExpenses);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [paymentFilter, setPaymentFilter] = useState("All");

    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const plantExpenses = useMemo(() => {
        return expenses.filter(
            (item) => item.plantCode === plantCode
        );
    }, [expenses, plantCode]);

    const filteredExpenses = useMemo(() => {
        return plantExpenses.filter((item) => {
            const searchText = search.toLowerCase();

            const matchesSearch = [
                item.instrumentCode,
                item.description,
                item.vendor,
                item.billNumber
            ].some((value) =>
                (value || "").toLowerCase().includes(searchText)
            );

            const matchesCategory =
                categoryFilter === "All" ||
                item.category === categoryFilter;

            const matchesPayment =
                paymentFilter === "All" ||
                item.paymentStatus === paymentFilter;

            return matchesSearch && matchesCategory && matchesPayment;
        });
    }, [plantExpenses, search, categoryFilter, paymentFilter]);

    const totalExpense = plantExpenses.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
    );

    const paidAmount = plantExpenses
        .filter((item) => item.paymentStatus === "Paid")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const pendingAmount = plantExpenses
        .filter((item) => item.paymentStatus === "Pending")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        });
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const handleAdd = () => {
        if (!plantCode) {
            alert("Please select Plant first.");
            return;
        }

        setFormData(initialForm);
        setEditingId(null);
        setShowForm(true);
    };

    const handleEdit = (item) => {
        setFormData({
            ...initialForm,
            ...item
        });

        setEditingId(item.id);
        setShowForm(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!plantCode) {
            alert("Please select Plant.");
            return;
        }

        if (Number(formData.amount) < 0) {
            alert("Expense amount cannot be negative.");
            return;
        }

        const expenseData = {
            ...formData,
            amount: Number(formData.amount),
            plantCode
        };

        if (editingId !== null) {
            setExpenses((prev) =>
                prev.map((item) =>
                    item.id === editingId
                        ? { ...expenseData, id: editingId }
                        : item
                )
            );

            alert("Expense updated successfully.");
        } else {
            setExpenses((prev) => [
                ...prev,
                {
                    ...expenseData,
                    id: Date.now()
                }
            ]);

            alert("Expense saved successfully.");
        }

        handleClose();
    };

    const handleDelete = (id) => {
        if (window.confirm("Are you sure you want to delete this expense?")) {
            setExpenses((prev) =>
                prev.filter((item) => item.id !== id)
            );
        }
    };

    const handleClose = () => {
        setShowForm(false);
        setFormData(initialForm);
        setEditingId(null);
    };

    const getPaymentStyle = (status) => {
        return status === "Paid"
            ? "bg-green-50 text-green-700"
            : "bg-amber-50 text-amber-700";
    };

    return (
        <div className="space-y-6">

            {/* Page Controls */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                <div className="w-full sm:max-w-sm">
                    <Select
                        label="Select Plant"
                        name="plantCode"
                        value={plantCode}
                        onChange={(e) => {
                            setPlantCode(e.target.value);
                            setSearch("");
                            setCategoryFilter("All");
                            setPaymentFilter("All");
                            setShowForm(false);
                        }}
                        placeholder="Select Plant"
                        options={[
                            { value: "7100", label: "7100" },
                            { value: "7200", label: "7200" }
                        ]}
                    />
                </div>

                <Button onClick={handleAdd} disabled={!plantCode}>
                    <Plus size={18} />
                    Add Expense
                </Button>
            </div>

            {/* Expense Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Total Expenses
                            </p>
                            <h3 className="mt-2 text-xl font-bold text-slate-800">
                                {plantCode ? formatCurrency(totalExpense) : "-"}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-blue-50 p-3">
                            <Receipt size={22} className="text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Paid Amount
                            </p>
                            <h3 className="mt-2 text-xl font-bold text-green-600">
                                {plantCode ? formatCurrency(paidAmount) : "-"}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-green-50 p-3">
                            <IndianRupee size={22} className="text-green-600" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Pending Amount
                            </p>
                            <h3 className="mt-2 text-xl font-bold text-amber-600">
                                {plantCode ? formatCurrency(pendingAmount) : "-"}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-amber-50 p-3">
                            <IndianRupee size={22} className="text-amber-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Add / Edit Expense Form */}
            {showForm && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                        <div className="flex items-center gap-2">
                            <Receipt size={20} className="text-blue-600" />
                            <h3 className="font-bold text-slate-800">
                                {editingId !== null ? "Edit Expense" : "Add Expense"}
                            </h3>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        >
                            <X size={19} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 p-5">

                        <section>
                            <h4 className="mb-4 border-b border-slate-100 pb-3 text-sm font-bold text-blue-700">
                                Expense Information
                            </h4>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                                <Input
                                    label="Expense Date"
                                    name="expenseDate"
                                    type="date"
                                    value={formData.expenseDate}
                                    onChange={handleChange}
                                    required
                                />

                                <Select
                                    label="Expense Category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    options={[
                                        { value: "Calibration Charges", label: "Calibration Charges" },
                                        { value: "Repair & Maintenance", label: "Repair & Maintenance" },
                                        { value: "Transportation", label: "Transportation" },
                                        { value: "Other", label: "Other" }
                                    ]}
                                />

                                <Input
                                    label="Instrument ID Code"
                                    name="instrumentCode"
                                    value={formData.instrumentCode}
                                    onChange={handleChange}
                                    placeholder="Enter instrument ID"
                                />

                                <Input
                                    label="Instrument Description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Enter instrument description"
                                />

                                <Input
                                    label="Vendor / Calibration Agency"
                                    name="vendor"
                                    value={formData.vendor}
                                    onChange={handleChange}
                                    placeholder="Enter vendor name"
                                    required
                                />

                                <Input
                                    label="Invoice / Bill Number"
                                    name="billNumber"
                                    value={formData.billNumber}
                                    onChange={handleChange}
                                    placeholder="Enter bill number"
                                />

                                <Input
                                    label="Amount (₹)"
                                    name="amount"
                                    type="number"
                                    value={formData.amount}
                                    onChange={handleChange}
                                    placeholder="Enter amount"
                                    required
                                />

                                <Select
                                    label="Payment Mode"
                                    name="paymentMode"
                                    value={formData.paymentMode}
                                    onChange={handleChange}
                                    options={[
                                        { value: "Bank Transfer", label: "Bank Transfer" },
                                        { value: "UPI", label: "UPI" },
                                        { value: "Cash", label: "Cash" },
                                        { value: "Cheque", label: "Cheque" },
                                        { value: "Other", label: "Other" }
                                    ]}
                                />

                                <Select
                                    label="Payment Status"
                                    name="paymentStatus"
                                    value={formData.paymentStatus}
                                    onChange={handleChange}
                                    options={[
                                        { value: "Paid", label: "Paid" },
                                        { value: "Pending", label: "Pending" }
                                    ]}
                                />

                            </div>
                        </section>

                        <section className="border-t border-slate-100 pt-5">
                            <Input
                                label="Remarks"
                                name="remarks"
                                value={formData.remarks}
                                onChange={handleChange}
                                placeholder="Enter expense remarks"
                            />
                        </section>

                        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">

                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handleClose}
                            >
                                Cancel
                            </Button>

                            <Button type="submit">
                                <Save size={17} />
                                {editingId !== null ? "Update Expense" : "Save Expense"}
                            </Button>

                        </div>
                    </form>
                </div>
            )}

            {/* Expense Records */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 xl:flex-row xl:items-center">

                    <div>
                        <h3 className="font-bold text-slate-800">
                            Expense Records
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            {plantCode
                                ? `${filteredExpenses.length} records found`
                                : "Please select a plant"}
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">

                        <div className="relative sm:w-64">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search expenses..."
                                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none"
                        >
                            <option value="All">All Categories</option>
                            <option value="Calibration Charges">Calibration Charges</option>
                            <option value="Repair & Maintenance">Repair & Maintenance</option>
                            <option value="Transportation">Transportation</option>
                            <option value="Other">Other</option>
                        </select>

                        <select
                            value={paymentFilter}
                            onChange={(e) => setPaymentFilter(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none"
                        >
                            <option value="All">All Payments</option>
                            <option value="Paid">Paid</option>
                            <option value="Pending">Pending</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1150px] text-left text-sm">

                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Sr. No.</th>
                                <th className="px-4 py-3">Expense Date</th>
                                <th className="px-4 py-3">Instrument ID</th>
                                <th className="px-4 py-3">Description</th>
                                <th className="px-4 py-3">Category</th>
                                <th className="px-4 py-3">Vendor</th>
                                <th className="px-4 py-3">Bill Number</th>
                                <th className="px-4 py-3">Amount</th>
                                <th className="px-4 py-3">Payment Mode</th>
                                <th className="px-4 py-3">Payment Status</th>
                                <th className="px-4 py-3 text-center">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {!plantCode ? (
                                <tr>
                                    <td colSpan="11" className="px-4 py-12 text-center text-slate-500">
                                        Please select a plant to view expenses.
                                    </td>
                                </tr>
                            ) : filteredExpenses.length > 0 ? (
                                filteredExpenses.map((item, index) => (
                                    <tr key={item.id} className="hover:bg-slate-50">

                                        <td className="px-4 py-3">{index + 1}</td>

                                        <td className="px-4 py-3">
                                            {formatDate(item.expenseDate)}
                                        </td>

                                        <td className="px-4 py-3 font-semibold text-blue-700">
                                            {item.instrumentCode || "-"}
                                        </td>

                                        <td className="px-4 py-3 font-medium text-slate-800">
                                            {item.description || "-"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {item.category}
                                        </td>

                                        <td className="px-4 py-3">
                                            {item.vendor}
                                        </td>

                                        <td className="px-4 py-3">
                                            {item.billNumber || "-"}
                                        </td>

                                        <td className="px-4 py-3 font-semibold text-slate-800">
                                            {formatCurrency(item.amount)}
                                        </td>

                                        <td className="px-4 py-3">
                                            {item.paymentMode}
                                        </td>

                                        <td className="px-4 py-3">
                                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getPaymentStyle(item.paymentStatus)}`}>
                                                {item.paymentStatus}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex justify-center gap-2">

                                                <button
                                                    type="button"
                                                    title="Edit"
                                                    onClick={() => handleEdit(item)}
                                                    className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    title="Delete"
                                                    onClick={() => handleDelete(item.id)}
                                                    className="rounded-md p-2 text-red-600 hover:bg-red-50"
                                                >
                                                    <Trash2 size={16} />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="11" className="px-4 py-12 text-center">
                                        <Receipt
                                            size={35}
                                            className="mx-auto mb-2 text-slate-300"
                                        />
                                        <p className="font-semibold text-slate-600">
                                            No expense records found
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Add your first expense for this plant.
                                        </p>
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Expenses;

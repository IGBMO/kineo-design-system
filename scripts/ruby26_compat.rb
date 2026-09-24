module Enumerable
  unless method_defined?(:filter_map)
    def filter_map
      return enum_for(__method__) unless block_given?

      each_with_object([]) do |element, results|
        value = yield(element)
        results << value if value
      end
    end
  end
end
